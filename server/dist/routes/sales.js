import { Router } from 'express';
import { sequelize } from '../config/database';
import { Sale, SaleItem } from '../models/Sale';
import SalePayment from '../models/SalePayment';
import Product from '../models/Product';
import User from '../models/User';
import Customer from '../models/Customer';
import CashShift from '../models/CashShift';
import { authenticate } from '../middleware/auth';
import { calculateDiscounts, incrementPromotionUsage } from '../services/promotionService';
const router = Router();
// POST /api/sales — create a new sale
router.post('/', authenticate, async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { items, payment_method, amount_paid, notes = '', tax_rate = 0.16, customer_id, promo_code, exchange_rate, reference, payments } = req.body;
        if (!items || items.length === 0) {
            res.status(400).json({ error: 'La venta debe tener al menos un producto' });
            await transaction.rollback();
            return;
        }
        // Verify cashier has an open shift (Corte de caja / turno obligatorio)
        const activeShift = await CashShift.findOne({
            where: {
                user_id: req.user.id,
                closedAt: null
            },
        });
        if (!activeShift) {
            res.status(400).json({ error: 'Debes abrir caja antes de registrar ventas' });
            await transaction.rollback();
            return;
        }
        // Load product categories for discount calculation
        const productIds = items.map(i => i.product_id);
        const products = await Product.findAll({
            where: { id: productIds },
            attributes: ['id', 'category_id'],
        });
        const categoryMap = new Map(products.map(p => [p.id, p.category_id]));
        const cartLines = items.map(i => ({
            product_id: i.product_id,
            category_id: categoryMap.get(i.product_id) ?? null,
            quantity: i.quantity,
            unit_price: i.unit_price,
        }));
        let discountResult;
        try {
            discountResult = await calculateDiscounts(cartLines, promo_code);
        }
        catch (err) {
            res.status(400).json({ error: err.message });
            await transaction.rollback();
            return;
        }
        const subtotal = discountResult.subtotal;
        const discount = discountResult.discount;
        const discountedSubtotal = discountResult.discountedSubtotal;
        const tax = parseFloat((discountedSubtotal * tax_rate).toFixed(2));
        const total = parseFloat((discountedSubtotal + tax).toFixed(2));
        const change = payment_method === 'credit' ? 0 : parseFloat((amount_paid - total).toFixed(2));
        // Handle credit customer validations
        let customer = null;
        if (payment_method === 'credit') {
            if (!customer_id) {
                res.status(400).json({ error: 'Debe especificar un cliente para compras a crédito (fiado)' });
                await transaction.rollback();
                return;
            }
            customer = await Customer.findByPk(customer_id);
            if (!customer || !customer.active) {
                res.status(404).json({ error: 'Cliente no encontrado o inactivo' });
                await transaction.rollback();
                return;
            }
            const currentDebt = Number(customer.debt);
            const limit = Number(customer.creditLimit);
            if (limit > 0 && (currentDebt + total) > limit) {
                res.status(400).json({ error: `La compra excede el límite de crédito del cliente. Deuda actual: ${currentDebt}, Límite: ${limit}` });
                await transaction.rollback();
                return;
            }
        }
        // Create sale
        const sale = await Sale.create({
            subtotal,
            tax,
            total,
            discount,
            promoCode: discountResult.promoCode ?? undefined,
            promotion_id: discountResult.promotion_id,
            paymentMethod: payment_method,
            amountPaid: payment_method === 'credit' ? 0 : amount_paid,
            change,
            notes,
            user_id: req.user.id,
            customer_id: customer ? customer.id : null,
            shift_id: activeShift.id,
        }, { transaction });
        // Create items & decrement stock
        for (const item of items) {
            await SaleItem.create({ sale_id: sale.id, product_id: item.product_id, quantity: item.quantity, unitPrice: item.unit_price, subtotal: item.unit_price * item.quantity }, { transaction });
            await Product.decrement('stock', { by: item.quantity, where: { id: item.product_id }, transaction });
        }
        // Update customer debt or cashier shift totals
        if (payment_method === 'credit' && customer) {
            await customer.update({ debt: Number(customer.debt) + total }, { transaction });
            await activeShift.update({ creditSales: Number(activeShift.creditSales) + total }, { transaction });
        }
        else if (payment_method === 'cash') {
            await activeShift.update({ cashSales: Number(activeShift.cashSales) + total }, { transaction });
        }
        else if (payment_method === 'card') {
            await activeShift.update({ cardSales: Number(activeShift.cardSales) + total }, { transaction });
        }
        // Create payment records for non-cash payments and mixed payments
        if (payment_method === 'mixed' && payments && payments.length > 0) {
            for (const payment of payments) {
                await SalePayment.create({
                    sale_id: sale.id,
                    paymentType: payment.type,
                    amount: payment.amount,
                    exchangeRate: payment.exchange_rate || null,
                    reference: payment.reference || null,
                    user_id: req.user.id,
                }, { transaction });
            }
        }
        else if (payment_method !== 'cash' && payment_method !== 'card' && payment_method !== 'credit') {
            await SalePayment.create({
                sale_id: sale.id,
                paymentType: payment_method,
                amount: total,
                exchangeRate: exchange_rate || null,
                reference: reference || null,
                user_id: req.user.id,
            }, { transaction });
        }
        await transaction.commit();
        if (discountResult.promotion_id) {
            await incrementPromotionUsage(discountResult.promotion_id);
        }
        // Return full sale
        const fullSale = await Sale.findByPk(sale.id, {
            include: [
                { model: SaleItem, as: 'items', include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'price'] }] },
                { model: User, as: 'user', attributes: ['id', 'name'] },
                { model: Customer, as: 'customer', attributes: ['id', 'name'] },
            ],
        });
        res.status(201).json(fullSale);
    }
    catch (err) {
        await transaction.rollback();
        res.status(500).json({ error: err.message });
    }
});
// GET /api/sales — list sales with pagination
router.get('/', authenticate, async (req, res) => {
    try {
        const page = Number(req.query['page'] ?? 1);
        const limit = Number(req.query['limit'] ?? 20);
        const offset = (page - 1) * limit;
        const { count, rows } = await Sale.findAndCountAll({
            include: [
                { model: SaleItem, as: 'items', include: [{ model: Product, as: 'product', attributes: ['id', 'name'] }] },
                { model: User, as: 'user', attributes: ['id', 'name'] },
            ],
            order: [['createdAt', 'DESC']],
            limit,
            offset,
        });
        res.json({ total: count, page, limit, data: rows });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET /api/sales/:id
router.get('/:id', authenticate, async (req, res) => {
    try {
        const sale = await Sale.findByPk(req.params['id'], {
            include: [
                { model: SaleItem, as: 'items', include: [{ model: Product, as: 'product' }] },
                { model: User, as: 'user', attributes: ['id', 'name'] },
            ],
        });
        if (!sale) {
            res.status(404).json({ error: 'Venta no encontrada' });
            return;
        }
        res.json(sale);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
export default router;

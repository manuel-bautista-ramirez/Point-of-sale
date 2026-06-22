import { Router } from 'express';
import { sequelize } from '../config/database';
import { Sale, SaleItem } from '../models/Sale';
import Product from '../models/Product';
import User from '../models/User';
import { authenticate } from '../middleware/auth';
const router = Router();
// POST /api/sales — create a new sale
router.post('/', authenticate, async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { items, payment_method, amount_paid, notes = '', tax_rate = 0.16 } = req.body;
        if (!items || items.length === 0) {
            res.status(400).json({ error: 'La venta debe tener al menos un producto' });
            await transaction.rollback();
            return;
        }
        // Calculate totals
        const subtotal = items.reduce((acc, i) => acc + i.unit_price * i.quantity, 0);
        const tax = parseFloat((subtotal * tax_rate).toFixed(2));
        const total = parseFloat((subtotal + tax).toFixed(2));
        const change = parseFloat((amount_paid - total).toFixed(2));
        // Create sale
        const sale = await Sale.create({ subtotal, tax, total, paymentMethod: payment_method, amountPaid: amount_paid, change, notes, user_id: req.user.id }, { transaction });
        // Create items & decrement stock
        for (const item of items) {
            await SaleItem.create({ sale_id: sale.id, product_id: item.product_id, quantity: item.quantity, unitPrice: item.unit_price, subtotal: item.unit_price * item.quantity }, { transaction });
            await Product.decrement('stock', { by: item.quantity, where: { id: item.product_id }, transaction });
        }
        await transaction.commit();
        // Return full sale
        const fullSale = await Sale.findByPk(sale.id, {
            include: [
                { model: SaleItem, as: 'items', include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'price'] }] },
                { model: User, as: 'user', attributes: ['id', 'name'] },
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

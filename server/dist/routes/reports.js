import { Router } from 'express';
import { fn, col, Op, literal } from 'sequelize';
import { Sale, SaleItem } from '../models/Sale';
import Product from '../models/Product';
import Category from '../models/Category';
import User from '../models/User';
import { authenticate } from '../middleware/auth';
import { parseDateRange, saleDateWhere, toCsv, fmtDate, } from '../services/reportService';
const router = Router();
// GET /api/reports/summary
router.get('/summary', authenticate, async (req, res) => {
    try {
        const range = parseDateRange(req.query);
        const period = await Sale.findOne({
            attributes: [
                [fn('COUNT', col('id')), 'count'],
                [fn('SUM', col('total')), 'total'],
                [fn('SUM', col('discount')), 'discount'],
                [fn('SUM', col('subtotal')), 'subtotal'],
            ],
            where: saleDateWhere(range),
            raw: true,
        });
        const lowStockCount = await Product.count({
            where: { active: true, stock: { [Op.lte]: literal('min_stock') } },
        });
        const outOfStock = await Product.count({ where: { active: true, stock: 0 } });
        res.json({
            from: fmtDate(range.from),
            to: fmtDate(range.to),
            count: Number(period?.count ?? 0),
            total: Number(period?.total ?? 0),
            subtotal: Number(period?.subtotal ?? 0),
            discount: Number(period?.discount ?? 0),
            avgTicket: Number(period?.count) > 0
                ? parseFloat((Number(period?.total) / Number(period?.count)).toFixed(2))
                : 0,
            lowStockCount,
            outOfStock,
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET /api/reports/sales-by-day
router.get('/sales-by-day', authenticate, async (req, res) => {
    try {
        const range = parseDateRange(req.query);
        const results = await Sale.findAll({
            attributes: [
                [fn('DATE', col('createdAt')), 'date'],
                [fn('COUNT', col('id')), 'count'],
                [fn('SUM', col('total')), 'total'],
                [fn('SUM', col('discount')), 'discount'],
            ],
            where: saleDateWhere(range),
            group: [fn('DATE', col('createdAt'))],
            order: [[fn('DATE', col('createdAt')), 'ASC']],
            raw: true,
        });
        res.json(results);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET /api/reports/products?order=desc|asc
router.get('/products', authenticate, async (req, res) => {
    try {
        const range = parseDateRange(req.query);
        const limit = Number(req.query['limit'] ?? 10);
        const order = req.query['order'] === 'asc' ? 'ASC' : 'DESC';
        const results = await SaleItem.findAll({
            attributes: [
                'product_id',
                [fn('SUM', col('SaleItem.quantity')), 'totalQty'],
                [fn('SUM', col('SaleItem.subtotal')), 'totalRevenue'],
            ],
            include: [
                {
                    model: Product, as: 'product',
                    attributes: ['id', 'name', 'price', 'cost'],
                    required: true,
                },
                {
                    model: Sale,
                    attributes: [],
                    where: saleDateWhere(range),
                    required: true,
                },
            ],
            group: ['product_id', 'product.id'],
            order: [[literal('totalQty'), order]],
            limit,
            subQuery: false,
        });
        res.json(results);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET /api/reports/inventory
router.get('/inventory', authenticate, async (_req, res) => {
    try {
        const products = await Product.findAll({
            where: { active: true },
            include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'color'] }],
            order: [['name', 'ASC']],
        });
        const rows = products.map(p => {
            const price = Number(p.price);
            const cost = Number(p.cost ?? 0);
            const stock = p.stock;
            let status = 'ok';
            if (stock === 0)
                status = 'out';
            else if (stock <= p.minStock)
                status = 'low';
            return {
                id: p.id,
                name: p.name,
                category: p.category?.name ?? 'Sin categoría',
                stock,
                minStock: p.minStock,
                price,
                cost,
                stockValue: parseFloat((stock * price).toFixed(2)),
                costValue: parseFloat((stock * cost).toFixed(2)),
                potentialProfit: parseFloat((stock * (price - cost)).toFixed(2)),
                status,
            };
        });
        const summary = {
            totalProducts: rows.length,
            totalStockValue: rows.reduce((a, r) => a + r.stockValue, 0),
            totalCostValue: rows.reduce((a, r) => a + r.costValue, 0),
            lowStockCount: rows.filter(r => r.status === 'low').length,
            outOfStockCount: rows.filter(r => r.status === 'out').length,
        };
        res.json({ products: rows, summary });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET /api/reports/cashiers
router.get('/cashiers', authenticate, async (req, res) => {
    try {
        const range = parseDateRange(req.query);
        const results = await Sale.findAll({
            attributes: [
                'user_id',
                [fn('COUNT', col('Sale.id')), 'count'],
                [fn('SUM', col('Sale.total')), 'total'],
                [fn('SUM', col('Sale.discount')), 'discount'],
                [fn('AVG', col('Sale.total')), 'avgTicket'],
            ],
            include: [
                { model: User, as: 'user', attributes: ['id', 'name', 'role'], required: false },
            ],
            where: saleDateWhere(range),
            group: ['user_id', 'user.id'],
            order: [[literal('total'), 'DESC']],
            subQuery: false,
        });
        res.json(results.map((r) => ({
            user_id: r.user_id,
            name: r.user?.name ?? 'Sin asignar',
            role: r.user?.role ?? '—',
            count: Number(r.get('count')),
            total: Number(r.get('total')),
            discount: Number(r.get('discount')),
            avgTicket: parseFloat(Number(r.get('avgTicket')).toFixed(2)),
        })));
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET /api/reports/profit
router.get('/profit', authenticate, async (req, res) => {
    try {
        const range = parseDateRange(req.query);
        const sales = await Sale.findAll({
            attributes: ['id', 'subtotal', 'discount', 'total', 'tax', 'createdAt'],
            where: saleDateWhere(range),
            include: [{
                    model: SaleItem, as: 'items',
                    include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'cost', 'price'] }],
                }],
        });
        let grossRevenue = 0;
        let totalDiscount = 0;
        let totalCost = 0;
        const productMap = new Map();
        for (const sale of sales) {
            grossRevenue += Number(sale.subtotal);
            totalDiscount += Number(sale.discount ?? 0);
            for (const item of sale.items ?? []) {
                const qty = item.quantity;
                const revenue = Number(item.subtotal);
                const unitCost = Number(item.product?.cost ?? 0);
                const itemCost = qty * unitCost;
                totalCost += itemCost;
                const pid = item.product_id;
                const existing = productMap.get(pid) ?? { name: item.product?.name ?? '—', revenue: 0, cost: 0, qty: 0 };
                existing.revenue += revenue;
                existing.cost += itemCost;
                existing.qty += qty;
                productMap.set(pid, existing);
            }
        }
        const netRevenue = parseFloat((grossRevenue - totalDiscount).toFixed(2));
        const profit = parseFloat((netRevenue - totalCost).toFixed(2));
        const margin = netRevenue > 0 ? parseFloat(((profit / netRevenue) * 100).toFixed(1)) : 0;
        const topProfitable = [...productMap.values()]
            .map(p => ({ ...p, profit: parseFloat((p.revenue - p.cost).toFixed(2)) }))
            .sort((a, b) => b.profit - a.profit)
            .slice(0, 10);
        // Profit by day
        const dayMap = new Map();
        for (const sale of sales) {
            const date = fmtDate(sale.createdAt);
            const entry = dayMap.get(date) ?? { revenue: 0, cost: 0, discount: 0 };
            entry.revenue += Number(sale.subtotal);
            entry.discount += Number(sale.discount ?? 0);
            for (const item of sale.items ?? []) {
                entry.cost += item.quantity * Number(item.product?.cost ?? 0);
            }
            dayMap.set(date, entry);
        }
        const byDay = [...dayMap.entries()]
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([date, d]) => ({
            date,
            revenue: parseFloat((d.revenue - d.discount).toFixed(2)),
            cost: parseFloat(d.cost.toFixed(2)),
            profit: parseFloat((d.revenue - d.discount - d.cost).toFixed(2)),
        }));
        res.json({
            from: fmtDate(range.from),
            to: fmtDate(range.to),
            grossRevenue: parseFloat(grossRevenue.toFixed(2)),
            totalDiscount: parseFloat(totalDiscount.toFixed(2)),
            netRevenue,
            totalCost: parseFloat(totalCost.toFixed(2)),
            profit,
            margin,
            byDay,
            topProfitable,
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET /api/reports/export?type=sales|products|inventory|cashiers|profit
router.get('/export', authenticate, async (req, res) => {
    try {
        const type = req.query['type'] ?? 'sales';
        const range = parseDateRange(req.query);
        let filename = `reporte-${type}-${fmtDate(range.from)}-${fmtDate(range.to)}.csv`;
        let csv = '';
        if (type === 'sales') {
            const days = await Sale.findAll({
                attributes: [
                    [fn('DATE', col('createdAt')), 'date'],
                    [fn('COUNT', col('id')), 'count'],
                    [fn('SUM', col('total')), 'total'],
                    [fn('SUM', col('discount')), 'discount'],
                ],
                where: saleDateWhere(range),
                group: [fn('DATE', col('createdAt'))],
                order: [[fn('DATE', col('createdAt')), 'ASC']],
                raw: true,
            });
            csv = toCsv([
                ['Fecha', 'Transacciones', 'Total', 'Descuentos'],
                ...days.map(d => [d.date, d.count, d.total, d.discount ?? 0]),
            ]);
        }
        else if (type === 'products') {
            const order = req.query['order'] === 'asc' ? 'ASC' : 'DESC';
            const products = await SaleItem.findAll({
                attributes: [
                    'product_id',
                    [fn('SUM', col('SaleItem.quantity')), 'totalQty'],
                    [fn('SUM', col('SaleItem.subtotal')), 'totalRevenue'],
                ],
                include: [
                    { model: Product, as: 'product', attributes: ['name'], required: true },
                    { model: Sale, attributes: [], where: saleDateWhere(range), required: true },
                ],
                group: ['product_id', 'product.id'],
                order: [[literal('totalQty'), order]],
                subQuery: false,
            });
            csv = toCsv([
                ['Producto', 'Unidades', 'Ingresos'],
                ...products.map((p) => [p.product?.name, p.get('totalQty'), p.get('totalRevenue')]),
            ]);
            filename = `reporte-productos-${order === 'ASC' ? 'menos-vendidos' : 'mas-vendidos'}.csv`;
        }
        else if (type === 'inventory') {
            const inv = await Product.findAll({
                where: { active: true },
                include: [{ model: Category, as: 'category', attributes: ['name'] }],
                order: [['name', 'ASC']],
            });
            csv = toCsv([
                ['Producto', 'Categoría', 'Stock', 'Stock Mín.', 'Precio', 'Costo', 'Valor Inventario', 'Estado'],
                ...inv.map(p => {
                    const status = p.stock === 0 ? 'Sin stock' : p.stock <= p.minStock ? 'Bajo' : 'OK';
                    return [
                        String(p.name),
                        p.category?.name ?? '—',
                        String(p.stock),
                        String(p.minStock ?? 0),
                        String(p.price),
                        String(p.cost ?? 0),
                        String(p.stock * Number(p.price)),
                        status,
                    ];
                }),
            ]);
        }
        else if (type === 'cashiers') {
            const cashiers = await Sale.findAll({
                attributes: [
                    'user_id',
                    [fn('COUNT', col('Sale.id')), 'count'],
                    [fn('SUM', col('Sale.total')), 'total'],
                    [fn('AVG', col('Sale.total')), 'avgTicket'],
                ],
                include: [{ model: User, as: 'user', attributes: ['name', 'role'] }],
                where: saleDateWhere(range),
                group: ['user_id', 'user.id'],
                subQuery: false,
            });
            csv = toCsv([
                ['Cajero', 'Rol', 'Ventas', 'Total', 'Ticket Promedio'],
                ...cashiers.map((c) => [c.user?.name ?? '—', c.user?.role ?? '—', c.get('count'), c.get('total'), c.get('avgTicket')]),
            ]);
        }
        else if (type === 'profit') {
            // Re-use profit logic inline
            const sales = await Sale.findAll({
                where: saleDateWhere(range),
                include: [{ model: SaleItem, as: 'items', include: [{ model: Product, as: 'product', attributes: ['name', 'cost'] }] }],
            });
            let gross = 0, disc = 0, cost = 0;
            for (const s of sales) {
                gross += Number(s.subtotal);
                disc += Number(s.discount ?? 0);
                for (const item of s.items ?? []) {
                    cost += item.quantity * Number(item.product?.cost ?? 0);
                }
            }
            const net = gross - disc;
            csv = toCsv([
                ['Concepto', 'Monto'],
                ['Ingresos brutos', gross.toFixed(2)],
                ['Descuentos', disc.toFixed(2)],
                ['Ingresos netos', net.toFixed(2)],
                ['Costo total', cost.toFixed(2)],
                ['Ganancia', (net - cost).toFixed(2)],
                ['Margen %', net > 0 ? (((net - cost) / net) * 100).toFixed(1) : '0'],
            ]);
        }
        else {
            res.status(400).json({ error: 'Tipo de reporte no válido' });
            return;
        }
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.send('\uFEFF' + csv); // BOM for Excel UTF-8
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Legacy aliases
router.get('/top-products', authenticate, async (req, res) => {
    req.query['order'] = 'desc';
    const range = parseDateRange(req.query);
    try {
        const limit = Number(req.query['limit'] ?? 10);
        const results = await SaleItem.findAll({
            attributes: [
                'product_id',
                [fn('SUM', col('SaleItem.quantity')), 'totalQty'],
                [fn('SUM', col('SaleItem.subtotal')), 'totalRevenue'],
            ],
            include: [
                { model: Product, as: 'product', attributes: ['id', 'name', 'price'], required: true },
                { model: Sale, attributes: [], where: saleDateWhere(range), required: true },
            ],
            group: ['product_id', 'product.id'],
            order: [[literal('totalQty'), 'DESC']],
            limit,
            subQuery: false,
        });
        res.json(results);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
export default router;

import { Router } from 'express';
import { fn, col, Op, literal } from 'sequelize';
import { Sale, SaleItem } from '../models/Sale';
import Product from '../models/Product';
import { authenticate } from '../middleware/auth';
const router = Router();
// GET /api/reports/summary  — totals for today / week / month
router.get('/summary', authenticate, async (_req, res) => {
    try {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - 7);
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const salesTotals = async (from) => await Sale.findOne({
            attributes: [
                [fn('COUNT', col('id')), 'count'],
                [fn('SUM', col('total')), 'total'],
            ],
            where: { createdAt: { [Op.gte]: from } },
            raw: true,
        });
        const [today, week, month] = await Promise.all([
            salesTotals(todayStart),
            salesTotals(weekStart),
            salesTotals(monthStart),
        ]);
        // Low stock products
        const lowStockCount = await Product.count({
            where: { active: true, stock: { [Op.lte]: literal('min_stock') } },
        });
        res.json({
            today: { count: Number(today?.count ?? 0), total: Number(today?.total ?? 0) },
            week: { count: Number(week?.count ?? 0), total: Number(week?.total ?? 0) },
            month: { count: Number(month?.count ?? 0), total: Number(month?.total ?? 0) },
            lowStockCount,
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET /api/reports/top-products  — best sellers
router.get('/top-products', authenticate, async (req, res) => {
    try {
        const limit = Number(req.query['limit'] ?? 10);
        const days = Number(req.query['days'] ?? 30);
        const since = new Date();
        since.setDate(since.getDate() - days);
        const results = await SaleItem.findAll({
            attributes: [
                'product_id',
                [fn('SUM', col('SaleItem.quantity')), 'totalQty'],
                [fn('SUM', col('SaleItem.subtotal')), 'totalRevenue'],
            ],
            include: [
                {
                    model: Product, as: 'product',
                    attributes: ['id', 'name', 'price'],
                    required: true,
                },
                {
                    model: Sale, as: undefined,
                    attributes: [],
                    where: { createdAt: { [Op.gte]: since } },
                    required: true,
                },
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
// GET /api/reports/sales-by-day  — last N days aggregated
router.get('/sales-by-day', authenticate, async (req, res) => {
    try {
        const days = Number(req.query['days'] ?? 30);
        const since = new Date();
        since.setDate(since.getDate() - days);
        const results = await Sale.findAll({
            attributes: [
                [fn('DATE', col('createdAt')), 'date'],
                [fn('COUNT', col('id')), 'count'],
                [fn('SUM', col('total')), 'total'],
            ],
            where: { createdAt: { [Op.gte]: since } },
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
export default router;

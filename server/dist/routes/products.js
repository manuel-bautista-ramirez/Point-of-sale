import { Router } from 'express';
import { Op } from 'sequelize';
import Product from '../models/Product';
import Category from '../models/Category';
import { authenticate, requireAdmin } from '../middleware/auth';
const router = Router();
// GET /api/products
router.get('/', authenticate, async (req, res) => {
    try {
        const { search, category_id, low_stock } = req.query;
        const where = { active: true };
        if (search)
            where['name'] = { [Op.like]: `%${search}%` };
        if (category_id)
            where['category_id'] = category_id;
        if (low_stock === 'true')
            where['stock'] = { [Op.lte]: 5 };
        const products = await Product.findAll({
            where,
            include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'color'] }],
            order: [['name', 'ASC']],
        });
        res.json(products);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET /api/products/:id
router.get('/:id', authenticate, async (req, res) => {
    try {
        const product = await Product.findByPk(req.params['id'], {
            include: [{ model: Category, as: 'category' }],
        });
        if (!product) {
            res.status(404).json({ error: 'Producto no encontrado' });
            return;
        }
        res.json(product);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// POST /api/products  (admin only)
router.post('/', authenticate, requireAdmin, async (req, res) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json(product);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
// PUT /api/products/:id  (admin only)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
    try {
        const product = await Product.findByPk(req.params['id']);
        if (!product) {
            res.status(404).json({ error: 'Producto no encontrado' });
            return;
        }
        await product.update(req.body);
        res.json(product);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
// DELETE /api/products/:id  (admin only — soft delete)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
    try {
        const product = await Product.findByPk(req.params['id']);
        if (!product) {
            res.status(404).json({ error: 'Producto no encontrado' });
            return;
        }
        await product.update({ active: false });
        res.json({ message: 'Producto desactivado' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
export default router;

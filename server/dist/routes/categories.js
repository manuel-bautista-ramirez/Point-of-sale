import { Router } from 'express';
import Category from '../models/Category';
import { authenticate, requireAdmin } from '../middleware/auth';
const router = Router();
// GET /api/categories
router.get('/', authenticate, async (_req, res) => {
    try {
        const categories = await Category.findAll({ order: [['name', 'ASC']] });
        res.json(categories);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// POST /api/categories
router.post('/', authenticate, requireAdmin, async (req, res) => {
    try {
        const category = await Category.create(req.body);
        res.status(201).json(category);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
// PUT /api/categories/:id
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
    try {
        const category = await Category.findByPk(req.params['id']);
        if (!category) {
            res.status(404).json({ error: 'Categoría no encontrada' });
            return;
        }
        await category.update(req.body);
        res.json(category);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
// DELETE /api/categories/:id
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
    try {
        const category = await Category.findByPk(req.params['id']);
        if (!category) {
            res.status(404).json({ error: 'Categoría no encontrada' });
            return;
        }
        await category.destroy();
        res.json({ message: 'Categoría eliminada' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
export default router;

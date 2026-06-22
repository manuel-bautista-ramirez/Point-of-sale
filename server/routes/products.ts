import { Router, Request, Response } from 'express';
import { Op } from 'sequelize';
import Product from '../models/Product';
import Category from '../models/Category';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// GET /api/products
router.get('/', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, category_id, low_stock } = req.query;
    const where: Record<string, any> = { active: true };

    if (search)      where['name'] = { [Op.like]: `%${search}%` };
    if (category_id) where['category_id'] = category_id;
    if (low_stock === 'true') where['stock'] = { [Op.lte]: 5 };

    const products = await Product.findAll({
      where,
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'color'] }],
      order: [['name', 'ASC']],
    });
    res.json(products);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/:id
router.get('/:id', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.findByPk(req.params['id'] as string, {
      include: [{ model: Category, as: 'category' }],
    });
    if (!product) { res.status(404).json({ error: 'Producto no encontrado' }); return; }
    res.json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/products  (admin only)
router.post('/', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/products/:id  (admin only)
router.put('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.findByPk(req.params['id'] as string);
    if (!product) { res.status(404).json({ error: 'Producto no encontrado' }); return; }
    await product.update(req.body);
    res.json(product);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/products/:id  (admin only — soft delete)
router.delete('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.findByPk(req.params['id'] as string);
    if (!product) { res.status(404).json({ error: 'Producto no encontrado' }); return; }
    await product.update({ active: false });
    res.json({ message: 'Producto desactivado' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

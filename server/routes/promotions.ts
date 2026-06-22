import { Router, Request, Response } from 'express';
import { Op } from 'sequelize';
import Promotion from '../models/Promotion';
import Product from '../models/Product';
import Category from '../models/Category';
import { authenticate, requireAdmin } from '../middleware/auth';
import { calculateDiscounts, CartLine } from '../services/promotionService';

const router = Router();

interface CreatePromotionBody {
  name:           string;
  description?:   string;
  type:           'product' | 'category' | 'volume' | 'promo_code';
  discount_type:  'percent' | 'fixed';
  discount_value: number;
  product_id?:    number;
  category_id?:   number;
  min_quantity?:  number;
  promo_code?:    string;
  start_date?:    string;
  end_date?:      string;
  active?:        boolean;
  max_uses?:      number;
}

// GET /api/promotions — listar todas (admin)
router.get('/', authenticate, requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const promotions = await Promotion.findAll({
      include: [
        { model: Product,  as: 'product',  attributes: ['id', 'name'] },
        { model: Category, as: 'category', attributes: ['id', 'name', 'color'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(promotions);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/promotions/active — promociones activas (POS)
router.get('/active', authenticate, async (_req: Request, res: Response): Promise<void> => {
  try {
    const now = new Date();
    const promotions = await Promotion.findAll({
      where: {
        active: true,
        [Op.and]: [
          { [Op.or]: [{ startDate: null }, { startDate: { [Op.lte]: now } }] },
          { [Op.or]: [{ endDate: null },   { endDate:   { [Op.gte]: now } }] },
        ],
      },
      attributes: ['id', 'name', 'type', 'discountType', 'discountValue', 'promoCode', 'minQuantity'],
      order: [['name', 'ASC']],
    });
    res.json(promotions);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/promotions/calculate — calcular descuento para carrito
router.post('/calculate', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const { items, promo_code } = req.body as { items: CartLine[]; promo_code?: string };
    if (!items || items.length === 0) {
      res.json({ subtotal: 0, discount: 0, discountedSubtotal: 0, appliedPromotions: [], promotion_id: null, promoCode: null });
      return;
    }
    const result = await calculateDiscounts(items, promo_code);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/promotions — crear promoción (admin)
router.post('/', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as CreatePromotionBody;

    if (!body.name || !body.type || !body.discount_type || body.discount_value == null) {
      res.status(400).json({ error: 'Nombre, tipo y valor de descuento son requeridos' });
      return;
    }

    if (body.type === 'product' && !body.product_id) {
      res.status(400).json({ error: 'Debe seleccionar un producto' });
      return;
    }
    if (body.type === 'category' && !body.category_id) {
      res.status(400).json({ error: 'Debe seleccionar una categoría' });
      return;
    }
    if (body.type === 'volume' && (!body.product_id || !body.min_quantity)) {
      res.status(400).json({ error: 'Debe seleccionar producto y cantidad mínima' });
      return;
    }
    if (body.type === 'promo_code' && !body.promo_code?.trim()) {
      res.status(400).json({ error: 'Debe ingresar un código promocional' });
      return;
    }

    const promo = await Promotion.create({
      name:          body.name,
      description:   body.description ?? '',
      type:          body.type,
      discountType:  body.discount_type,
      discountValue: body.discount_value,
      product_id:    body.product_id ?? null,
      category_id:   body.category_id ?? null,
      minQuantity:   body.min_quantity ?? null,
      promoCode:     body.promo_code?.trim().toUpperCase() ?? null,
      startDate:     body.start_date ? new Date(body.start_date) : null,
      endDate:       body.end_date   ? new Date(body.end_date)   : null,
      active:        body.active ?? true,
      maxUses:       body.max_uses ?? null,
    });

    const full = await Promotion.findByPk(promo.id, {
      include: [
        { model: Product,  as: 'product' },
        { model: Category, as: 'category' },
      ],
    });
    res.status(201).json(full);
  } catch (err: any) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      res.status(400).json({ error: 'El código promocional ya existe' });
      return;
    }
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/promotions/:id — actualizar (admin)
router.put('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const promo = await Promotion.findByPk(req.params['id'] as string);
    if (!promo) { res.status(404).json({ error: 'Promoción no encontrada' }); return; }

    const body = req.body as Partial<CreatePromotionBody>;
    await promo.update({
      name:          body.name          ?? promo.name,
      description:   body.description   ?? promo.description,
      discountType:  body.discount_type ?? promo.discountType,
      discountValue: body.discount_value ?? promo.discountValue,
      product_id:    body.product_id    !== undefined ? body.product_id  : promo.product_id,
      category_id:   body.category_id   !== undefined ? body.category_id : promo.category_id,
      minQuantity:   body.min_quantity  !== undefined ? body.min_quantity : promo.minQuantity,
      promoCode:     body.promo_code    ? body.promo_code.trim().toUpperCase() : promo.promoCode,
      startDate:     body.start_date    !== undefined ? (body.start_date ? new Date(body.start_date) : null) : promo.startDate,
      endDate:       body.end_date      !== undefined ? (body.end_date   ? new Date(body.end_date)   : null) : promo.endDate,
      active:        body.active        !== undefined ? body.active : promo.active,
      maxUses:       body.max_uses      !== undefined ? body.max_uses : promo.maxUses,
    });

    const full = await Promotion.findByPk(promo.id, {
      include: [
        { model: Product,  as: 'product' },
        { model: Category, as: 'category' },
      ],
    });
    res.json(full);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/promotions/:id — desactivar (admin)
router.delete('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const promo = await Promotion.findByPk(req.params['id'] as string);
    if (!promo) { res.status(404).json({ error: 'Promoción no encontrada' }); return; }
    await promo.update({ active: false });
    res.json({ message: 'Promoción desactivada' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

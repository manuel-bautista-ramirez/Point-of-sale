import { Router, Request, Response } from 'express';
import { Op } from 'sequelize';
import { authenticate, requireAdmin } from '../middleware/auth';
import Refund from '../models/Refund';
import { Sale, SaleItem } from '../models/Sale';
import Product from '../models/Product';
import Customer from '../models/Customer';
import User from '../models/User';

const router = Router();

interface CreateRefundBody {
  sale_id: number;
  reason: 'defective' | 'wrong_item' | 'customer_request' | 'other';
  reasonDetails?: string;
  refundAmount: number;
  refundMethod?: 'cash' | 'card' | 'store_credit';
}

// GET /api/refunds - listar todas las devoluciones (admin)
router.get('/', authenticate, requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const refunds = await Refund.findAll({
      include: [
        { 
          model: Sale, 
          as: 'sale',
          include: [
            { model: Customer, as: 'customer' },
            { model: SaleItem, as: 'items', include: [{ model: Product, as: 'product' }] }
          ]
        },
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'approver', attributes: ['id', 'name', 'email'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(refunds);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/refunds/:id - obtener devolución por ID
router.get('/:id', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const refund = await Refund.findByPk(req.params['id'] as string, {
      include: [
        { 
          model: Sale, 
          as: 'sale',
          include: [
            { model: Customer, as: 'customer' },
            { model: SaleItem, as: 'items', include: [{ model: Product, as: 'product' }] }
          ]
        },
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'approver', attributes: ['id', 'name', 'email'] },
      ],
    });

    if (!refund) {
      res.status(404).json({ error: 'Devolución no encontrada' });
      return;
    }

    res.json(refund);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/refunds - crear solicitud de devolución
router.post('/', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as CreateRefundBody;

    if (!body.sale_id || !body.reason || !body.refundAmount) {
      res.status(400).json({ error: 'Venta, razón y monto son requeridos' });
      return;
    }

    const sale = await Sale.findByPk(body.sale_id);
    if (!sale) {
      res.status(404).json({ error: 'Venta no encontrada' });
      return;
    }

    if (body.refundAmount > Number(sale.total)) {
      res.status(400).json({ error: 'El monto de reembolso no puede exceder el total de la venta' });
      return;
    }

    const refund = await Refund.create({
      sale_id: body.sale_id,
      user_id: req.user?.id,
      reason: body.reason,
      reasonDetails: body.reasonDetails,
      refundAmount: body.refundAmount,
      refundMethod: body.refundMethod || 'cash',
      status: 'pending',
    });

    const fullRefund = await Refund.findByPk(refund.id, {
      include: [
        { model: Sale, as: 'sale', include: [{ model: Customer, as: 'customer' }] },
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
      ],
    });

    res.status(201).json(fullRefund);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/refunds/:id/approve - aprobar devolución (admin)
router.put('/:id/approve', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const refund = await Refund.findByPk(req.params['id'] as string);
    if (!refund) {
      res.status(404).json({ error: 'Devolución no encontrada' });
      return;
    }

    if (refund.status !== 'pending') {
      res.status(400).json({ error: 'Solo se pueden aprobar devoluciones pendientes' });
      return;
    }

    await refund.update({
      status: 'approved',
      approvedBy: req.user?.id,
      approvedAt: new Date(),
    });

    const fullRefund = await Refund.findByPk(refund.id, {
      include: [
        { model: Sale, as: 'sale' },
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'approver', attributes: ['id', 'name', 'email'] },
      ],
    });

    res.json(fullRefund);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/refunds/:id/reject - rechazar devolución (admin)
router.put('/:id/reject', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { notes } = req.body as { notes?: string };
    const refund = await Refund.findByPk(req.params['id'] as string);
    
    if (!refund) {
      res.status(404).json({ error: 'Devolución no encontrada' });
      return;
    }

    if (refund.status !== 'pending') {
      res.status(400).json({ error: 'Solo se pueden rechazar devoluciones pendientes' });
      return;
    }

    await refund.update({
      status: 'rejected',
      approvedBy: req.user?.id,
      approvedAt: new Date(),
      notes: notes || 'Devolución rechazada',
    });

    const fullRefund = await Refund.findByPk(refund.id, {
      include: [
        { model: Sale, as: 'sale' },
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'approver', attributes: ['id', 'name', 'email'] },
      ],
    });

    res.json(fullRefund);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/refunds/:id/complete - completar devolución (admin)
router.put('/:id/complete', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const refund = await Refund.findByPk(req.params['id'] as string);
    
    if (!refund) {
      res.status(404).json({ error: 'Devolución no encontrada' });
      return;
    }

    if (refund.status !== 'approved') {
      res.status(400).json({ error: 'Solo se pueden completar devoluciones aprobadas' });
      return;
    }

    await refund.update({
      status: 'completed',
      completedAt: new Date(),
    });

    const fullRefund = await Refund.findByPk(refund.id, {
      include: [
        { model: Sale, as: 'sale' },
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'approver', attributes: ['id', 'name', 'email'] },
      ],
    });

    res.json(fullRefund);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

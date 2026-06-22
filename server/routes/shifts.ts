import { Router, Request, Response } from 'express';
import { Op } from 'sequelize';
import CashShift from '../models/CashShift';
import CashTransaction from '../models/CashTransaction';
import User from '../models/User';
import { authenticate } from '../middleware/auth';
import {
  calcExpectedCash, calcDifference,
  buildShiftReport, getActiveShiftSummary,
} from '../services/shiftService';

const router = Router();

// GET /api/shifts/active — turno activo con resumen
router.get('/active', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const summary = await getActiveShiftSummary(req.user!.id);
    res.json(summary);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/shifts/open — abrir turno
router.post('/open', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const active = await CashShift.findOne({
      where: { user_id: req.user!.id, closedAt: null },
    });
    if (active) {
      res.status(400).json({ error: 'Ya tienes un turno activo abierto' });
      return;
    }

    const initialCash = Number(req.body.initialCash);
    if (isNaN(initialCash) || initialCash < 0) {
      res.status(400).json({ error: 'Monto inicial inválido' });
      return;
    }

    const shift = await CashShift.create({ user_id: req.user!.id, initialCash });
    const summary = await getActiveShiftSummary(req.user!.id);
    res.status(201).json(summary ?? shift);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/shifts/close — cierre con conciliación
router.post('/close', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const shift = await CashShift.findOne({
      where: { user_id: req.user!.id, closedAt: null },
    });
    if (!shift) {
      res.status(400).json({ error: 'No hay ningún turno activo para cerrar' });
      return;
    }

    const finalCash  = Number(req.body.finalCash);
    const closeNotes = (req.body.closeNotes as string) ?? '';
    const forceClose = req.body.forceClose === true;

    if (isNaN(finalCash) || finalCash < 0) {
      res.status(400).json({ error: 'Monto de arqueo final inválido' });
      return;
    }

    const expectedCash = calcExpectedCash(shift);
    const difference   = calcDifference(expectedCash, finalCash);

    if (difference !== 0 && !forceClose) {
      res.status(409).json({
        error: 'Diferencia en arqueo detectada',
        expectedCash,
        finalCash,
        difference,
        message: difference > 0
          ? `Sobrante de $${difference.toFixed(2)} — confirma para cerrar igualmente`
          : `Faltante de $${Math.abs(difference).toFixed(2)} — confirma para cerrar igualmente`,
      });
      return;
    }

    await shift.update({
      finalCash,
      expectedCash,
      difference,
      closeNotes,
      closedAt: new Date(),
    });

    const report = await buildShiftReport(shift.id!);
    res.json(report);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/shifts/transactions — entrada/retiro de efectivo
router.post('/transactions', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const shift = await CashShift.findOne({
      where: { user_id: req.user!.id, closedAt: null },
    });
    if (!shift) {
      res.status(400).json({ error: 'Debes abrir caja antes de registrar movimientos' });
      return;
    }

    const { type, amount, description } = req.body as {
      type: 'entry' | 'withdrawal';
      amount: number;
      description: string;
    };

    if (type !== 'entry' && type !== 'withdrawal') {
      res.status(400).json({ error: 'Tipo de movimiento inválido' });
      return;
    }

    const valAmount = Number(amount);
    if (isNaN(valAmount) || valAmount <= 0) {
      res.status(400).json({ error: 'Monto inválido' });
      return;
    }

    if (!description?.trim()) {
      res.status(400).json({ error: 'Descripción obligatoria' });
      return;
    }

    const transaction = await CashTransaction.create({
      shift_id: shift.id!,
      type,
      amount: valAmount,
      description: description.trim(),
      user_id: req.user!.id,
    });

    if (type === 'entry') {
      await shift.update({ cashEntries: Number(shift.cashEntries) + valAmount });
    } else {
      await shift.update({ cashWithdrawals: Number(shift.cashWithdrawals) + valAmount });
    }

    const summary = await getActiveShiftSummary(req.user!.id);
    res.status(201).json({ transaction, summary });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/shifts/history — historial de turnos
router.get('/history', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const page  = Number(req.query['page']  ?? 1);
    const limit = Number(req.query['limit'] ?? 20);
    const offset = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (req.user!.role !== 'admin') {
      where.user_id = req.user!.id;
    } else if (req.query['user_id']) {
      where.user_id = Number(req.query['user_id']);
    }

    if (req.query['status'] === 'open') {
      where.closedAt = null;
    } else if (req.query['status'] === 'closed') {
      where.closedAt = { [Op.ne]: null };
    }

    const { count, rows } = await CashShift.findAndCountAll({
      where,
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'role'] }],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    const data = rows.map(s => ({
      ...s.toJSON(),
      expectedCash: s.closedAt ? Number(s.expectedCash) : calcExpectedCash(s),
      isBalanced:   s.difference !== null ? Number(s.difference) === 0 : null,
    }));

    res.json({ total: count, page, limit, data });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/shifts/:id/report — reporte detallado de cierre
router.get('/:id/report', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const shiftId = Number(req.params['id']);
    const shift   = await CashShift.findByPk(shiftId);
    if (!shift) { res.status(404).json({ error: 'Turno no encontrado' }); return; }

    if (req.user!.role !== 'admin' && shift.user_id !== req.user!.id) {
      res.status(403).json({ error: 'No tienes acceso a este turno' });
      return;
    }

    const report = await buildShiftReport(shiftId);
    res.json(report);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/shifts/:id/transactions — auditoría de movimientos
router.get('/:id/transactions', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const shiftId = Number(req.params['id']);
    const shift   = await CashShift.findByPk(shiftId);
    if (!shift) { res.status(404).json({ error: 'Turno no encontrado' }); return; }

    if (req.user!.role !== 'admin' && shift.user_id !== req.user!.id) {
      res.status(403).json({ error: 'No tienes acceso a este turno' });
      return;
    }

    const transactions = await CashTransaction.findAll({
      where: { shift_id: shiftId },
      include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
      order: [['createdAt', 'ASC']],
    });

    res.json(transactions);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/shifts/:id/preview — vista previa de cierre (sin cerrar)
router.get('/:id/preview', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const shift = await CashShift.findOne({
      where: { id: req.params['id'], user_id: req.user!.id, closedAt: null },
    });
    if (!shift) { res.status(404).json({ error: 'Turno activo no encontrado' }); return; }

    const expectedCash = calcExpectedCash(shift);
    const salesSummary = await buildShiftReport(shift.id!);

    res.json({
      expectedCash,
      breakdown: {
        initialCash:     Number(shift.initialCash),
        cashSales:       Number(shift.cashSales),
        cashEntries:     Number(shift.cashEntries),
        cashWithdrawals: Number(shift.cashWithdrawals),
      },
      sales: salesSummary?.sales,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

import { Router, Request, Response } from 'express';
import { Op } from 'sequelize';
import AuditLog, { AuditAction, AuditEntity } from '../models/AuditLog';
import User from '../models/User';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// GET /api/audit - obtener todos los logs de auditoría
router.get('/', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { action, entity, user_id, start_date, end_date, page = 1, limit = 50 } = req.query;
    const where: Record<string, any> = {};

    if (action) where.action = action as AuditAction;
    if (entity) where.entity = entity as AuditEntity;
    if (user_id) where.user_id = Number(user_id);

    if (start_date && end_date) {
      where.createdAt = {
        [Op.between]: [new Date(start_date as string), new Date(end_date as string)],
      };
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows } = await AuditLog.findAndCountAll({
      where,
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset,
    });

    res.json({
      total: count,
      page: Number(page),
      limit: Number(limit),
      data: rows,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/audit/stats - obtener estadísticas de auditoría
router.get('/stats', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { start_date, end_date } = req.query;
    const where: Record<string, any> = {};

    if (start_date && end_date) {
      where.createdAt = {
        [Op.between]: [new Date(start_date as string), new Date(end_date as string)],
      };
    }

    const totalLogs = await AuditLog.count({ where });
    const successLogs = await AuditLog.count({ where: { ...where, status: 'success' } });
    const failureLogs = await AuditLog.count({ where: { ...where, status: 'failure' } });

    // Obtener todos los logs para calcular estadísticas manualmente
    const logs = await AuditLog.findAll({
      where,
      include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
      order: [['createdAt', 'DESC']],
    });

    const actionStats: Record<string, number> = {};
    const entityStats: Record<string, number> = {};
    const userStats: Record<number, { count: number; user: { id: number; name: string } }> = {};

    logs.forEach(log => {
      const action = log.action;
      const entity = log.entity;
      const userId = log.user_id;

      actionStats[action] = (actionStats[action] || 0) + 1;
      entityStats[entity] = (entityStats[entity] || 0) + 1;

      if (userId) {
        if (!userStats[userId]) {
          userStats[userId] = { count: 0, user: (log as any).user };
        }
        userStats[userId].count++;
      }
    });

    const byAction = Object.entries(actionStats).map(([action, count]) => ({ action, count }));
    const byEntity = Object.entries(entityStats).map(([entity, count]) => ({ entity, count }));
    const byUser = Object.values(userStats).map(({ count, user }) => ({ user_id: user.id, count, user }));

    res.json({
      total: totalLogs,
      success: successLogs,
      failure: failureLogs,
      by_action: byAction,
      by_entity: byEntity,
      by_user: byUser,
    });
  } catch (err: any) {
    console.error('Error en /api/audit/stats:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/audit/:id - obtener un log específico
router.get('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const log = await AuditLog.findByPk(req.params['id'] as string, {
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
    });
    if (!log) {
      res.status(404).json({ error: 'Log no encontrado' });
      return;
    }
    res.json(log);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

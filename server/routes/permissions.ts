import { Router, Request, Response } from 'express';
import Permission from '../models/Permission';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// GET /api/permissions/user/:userId - obtener permisos de un usuario
router.get('/user/:userId', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const permissions = await Permission.findAll({
      where: { user_id: req.params['userId'] as string },
    });
    res.json(permissions);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/permissions - crear permiso (admin only)
router.post('/', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const permission = await Permission.create(req.body);
    res.status(201).json(permission);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/permissions/:id - actualizar permiso (admin only)
router.put('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const permission = await Permission.findByPk(req.params['id'] as string);
    if (!permission) { res.status(404).json({ error: 'Permiso no encontrado' }); return; }
    await permission.update(req.body);
    res.json(permission);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/permissions/:id - eliminar permiso (admin only)
router.delete('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const permission = await Permission.findByPk(req.params['id'] as string);
    if (!permission) { res.status(404).json({ error: 'Permiso no encontrado' }); return; }
    await permission.destroy();
    res.json({ message: 'Permiso eliminado' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

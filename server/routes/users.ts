import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// GET /api/users  (admin)
router.get('/', authenticate, requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'active', 'createdAt'],
      order: [['name', 'ASC']],
    });
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/users  (admin)
router.post('/', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role } = req.body as {
      name: string; email: string; password: string; role: 'admin' | 'cajero';
    };

    const existing = await User.findOne({ where: { email } });
    if (existing) { res.status(409).json({ error: 'El email ya está registrado' }); return; }

    const hashed = await bcrypt.hash(password, 10);
    const user   = await User.create({ name, email, password: hashed, role });
    res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/users/:id  (admin)
router.put('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findByPk(req.params['id'] as string);
    if (!user) { res.status(404).json({ error: 'Usuario no encontrado' }); return; }

    const { name, email, role, active, password } = req.body;
    const updates: Record<string, any> = { name, email, role, active };
    if (password) updates['password'] = await bcrypt.hash(password, 10);

    await user.update(updates);
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role, active: user.active });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/users/:id  (admin — soft delete)
router.delete('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findByPk(req.params['id'] as string);
    if (!user) { res.status(404).json({ error: 'Usuario no encontrado' }); return; }
    await user.update({ active: false });
    res.json({ message: 'Usuario desactivado' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

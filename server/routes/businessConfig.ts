import { Router, Request, Response } from 'express';
import BusinessConfig from '../models/BusinessConfig';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// GET /api/business-config (public - no auth required)
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const config = await BusinessConfig.findOne();
    if (!config) {
      // Return default config if none exists
      res.json({
        id: null,
        name: 'Mi Negocio',
        address: '',
        phone: '',
        rfc: '',
        logo: '',
        ticketWidth: 58,
        ticketFooter: '¡Gracias por su compra!',
      });
      return;
    }
    res.json(config);
  } catch (err: any) {
    console.error('Error al obtener configuración del negocio:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/business-config (admin only)
router.post('/', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const config = await BusinessConfig.create(req.body);
    res.status(201).json(config);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/business-config/:id (admin only)
router.put('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const config = await BusinessConfig.findByPk(req.params['id'] as string);
    if (!config) { res.status(404).json({ error: 'Configuración no encontrada' }); return; }
    await config.update(req.body);
    res.json(config);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;

import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import cashDrawerService from '../services/cashDrawerService';

const router = Router();

// POST /api/cash-drawer/open - abrir cajón de dinero
router.post('/open', authenticate, async (req: Request, res: Response): Promise<void> => {
  if (!cashDrawerService.isConfigured()) {
    res.status(503).json({ error: 'Cajón de dinero no configurado. Configura CASH_DRAWER_PORT en server/.env' });
    return;
  }

  try {
    await cashDrawerService.openDrawer();
    res.json({ message: 'Cajón de dinero abierto exitosamente' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/cash-drawer/test - probar conexión con cajón
router.get('/test', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const connected = await cashDrawerService.testConnection();
    res.json({ configured: cashDrawerService.isConfigured(), connected });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

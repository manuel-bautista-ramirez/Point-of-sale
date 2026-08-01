import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import scaleService from '../services/scaleService';

const router = Router();

// GET /api/scale/weight - obtener peso actual de la báscula
router.get('/weight', authenticate, async (req: Request, res: Response): Promise<void> => {
  if (!scaleService.isConfigured()) {
    res.status(503).json({ error: 'Báscula no configurada. Configura SCALE_PORT en server/.env' });
    return;
  }

  try {
    if (!scaleService.isConnected()) {
      await scaleService.connect();
    }
    
    const { weight, stable } = scaleService.getWeight();
    res.json({ weight, stable });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/scale/connect - conectar a la báscula
router.post('/connect', authenticate, async (req: Request, res: Response): Promise<void> => {
  if (!scaleService.isConfigured()) {
    res.status(503).json({ error: 'Báscula no configurada. Configura SCALE_PORT en server/.env' });
    return;
  }

  try {
    await scaleService.connect();
    res.json({ message: 'Báscula conectada exitosamente' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/scale/disconnect - desconectar de la báscula
router.post('/disconnect', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    await scaleService.disconnect();
    res.json({ message: 'Báscula desconectada' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/scale/status - obtener estado de la báscula
router.get('/status', authenticate, async (req: Request, res: Response): Promise<void> => {
  res.json({
    configured: scaleService.isConfigured(),
    connected: scaleService.isConnected(),
    weight: scaleService.getWeight(),
  });
});

export default router;

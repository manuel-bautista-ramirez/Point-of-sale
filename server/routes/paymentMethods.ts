import { Router, Request, Response } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth';
import PaymentMethod from '../models/PaymentMethod';

const router = Router();

// GET /api/payment-methods - obtener todos los métodos de pago
router.get('/', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const methods = await PaymentMethod.findAll();
    res.json(methods);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/payment-methods/:id - actualizar método de pago (habilitar/deshabilitar)
router.put('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { enabled } = req.body;
    const method = await PaymentMethod.findByPk(req.params['id'] as string);
    
    if (!method) {
      res.status(404).json({ error: 'Método de pago no encontrado' });
      return;
    }

    await method.update({ enabled });
    res.json(method);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/payment-methods/mercado-pago/config - configurar Mercado Pago
router.post('/mercado-pago/config', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { accessToken } = req.body;
    
    if (!accessToken) {
      res.status(400).json({ error: 'Access token es requerido' });
      return;
    }

    // Actualizar configuración de Mercado Pago en el método QR
    const qrMethod = await PaymentMethod.findOne({ where: { type: 'mercado_pago_qr' } });
    if (qrMethod) {
      await qrMethod.update({ 
        config: { accessToken },
        enabled: true 
      });
    }

    // Actualizar configuración de Mercado Pago en el método Link
    const linkMethod = await PaymentMethod.findOne({ where: { type: 'mercado_pago_link' } });
    if (linkMethod) {
      await linkMethod.update({ 
        config: { accessToken },
        enabled: true 
      });
    }

    res.json({ message: 'Configuración guardada' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import mercadoPagoService from '../services/mercadoPagoService';

const router = Router();

// Helper function to check if MercadoPago is configured
const checkMercadoPagoConfig = (res: Response): boolean => {
  if (!mercadoPagoService.isConfigured()) {
    res.status(503).json({ error: 'MercadoPago no está configurado. Contacta al administrador.' });
    return false;
  }
  return true;
};

interface CreatePaymentBody {
  items: Array<{
    title: string;
    unit_price: number;
    quantity: number;
  }>;
  saleId: number;
}

interface CreateQRBody {
  amount: number;
  description: string;
  saleId: number;
}

// POST /api/payments/create - crear preferencia de pago
router.post('/create', authenticate, async (req: Request, res: Response): Promise<void> => {
  if (!checkMercadoPagoConfig(res)) return;

  try {
    const body = req.body as CreatePaymentBody;

    if (!body.items || body.items.length === 0) {
      res.status(400).json({ error: 'Items son requeridos' });
      return;
    }

    if (!body.saleId) {
      res.status(400).json({ error: 'Sale ID es requerido' });
      return;
    }

    const preference = await mercadoPagoService.createPreference(
      body.items,
      String(body.saleId)
    );

    res.json(preference);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/payments/create-qr - crear QR de pago in-store
router.post('/create-qr', authenticate, async (req: Request, res: Response): Promise<void> => {
  if (!checkMercadoPagoConfig(res)) return;

  try {
    const body = req.body as CreateQRBody;

    if (!body.amount || body.amount <= 0) {
      res.status(400).json({ error: 'Monto válido es requerido' });
      return;
    }

    if (!body.saleId) {
      res.status(400).json({ error: 'Sale ID es requerido' });
      return;
    }

    const qr = await mercadoPagoService.createQRPayment(
      body.amount,
      body.description || 'Pago en POS',
      String(body.saleId)
    );

    res.json(qr);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/payments/:id - obtener información de pago
router.get('/:id', authenticate, async (req: Request, res: Response): Promise<void> => {
  if (!checkMercadoPagoConfig(res)) return;

  try {
    const payment = await mercadoPagoService.getPayment(req.params['id'] as string);
    res.json(payment);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/payments/:id/refund - reembolsar pago
router.post('/:id/refund', authenticate, async (req: Request, res: Response): Promise<void> => {
  if (!checkMercadoPagoConfig(res)) return;

  try {
    const refund = await mercadoPagoService.refundPayment(req.params['id'] as string);
    res.json(refund);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/payments/notifications - webhook de Mercado Pago
router.post('/notifications', async (req: Request, res: Response): Promise<void> => {
  if (!checkMercadoPagoConfig(res)) return;

  try {
    const { type, data } = req.body;

    if (type === 'payment') {
      const paymentId = data.id;
      const payment = await mercadoPagoService.getPayment(paymentId);
      
      console.log('Payment notification:', payment);
    }

    res.status(200).send('OK');
  } catch (err: any) {
    console.error('Error procesando webhook:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;

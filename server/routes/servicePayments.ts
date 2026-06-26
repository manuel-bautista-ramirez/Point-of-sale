import { Router, Request, Response } from 'express';
import { Op } from 'sequelize';
import ServicePayment, { ServiceType, ServiceStatus } from '../models/ServicePayment';
import User from '../models/User';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// GET /api/service-payments - obtener todos los pagos de servicios
router.get('/', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const { service_type, status, start_date, end_date } = req.query;
    const where: Record<string, any> = {};

    if (service_type) where.service_type = service_type as ServiceType;
    if (status) where.status = status as ServiceStatus;
    if (req.user!.role !== 'admin') {
      where.user_id = req.user!.id;
    }

    if (start_date && end_date) {
      where.createdAt = {
        [Op.between]: [new Date(start_date as string), new Date(end_date as string)],
      };
    }

    const payments = await ServicePayment.findAll({
      where,
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']],
    });
    res.json(payments);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/service-payments/:id - obtener un pago por ID
router.get('/:id', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const payment = await ServicePayment.findByPk(req.params['id'] as string, {
      include: [{ model: require('../models/User').default, as: 'user', attributes: ['id', 'name', 'email'] }],
    });
    if (!payment) {
      res.status(404).json({ error: 'Pago no encontrado' });
      return;
    }
    if (req.user!.role !== 'admin' && payment.user_id !== req.user!.id) {
      res.status(403).json({ error: 'No tienes acceso a este pago' });
      return;
    }
    res.json(payment);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/service-payments - crear un nuevo pago de servicio
router.post('/', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      service_type,
      service_provider,
      account_number,
      amount,
    } = req.body as {
      service_type: ServiceType;
      service_provider: string;
      account_number: string;
      amount: number;
    };

    if (!service_type || !service_provider || !account_number || !amount) {
      res.status(400).json({ error: 'Todos los campos son requeridos' });
      return;
    }

    if (amount <= 0) {
      res.status(400).json({ error: 'El monto debe ser mayor a 0' });
      return;
    }

    // Generar referencia única
    const reference = `SRV-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const payment = await ServicePayment.create({
      user_id: req.user!.id,
      service_type,
      service_provider,
      account_number,
      amount,
      status: 'pending',
      reference,
    });

    // Simular procesamiento del pago (en producción esto se conectaría con API real)
    setTimeout(async () => {
      try {
        const success = Math.random() > 0.1; // 90% éxito simulado
        const updateData: any = {
          status: success ? 'completed' : 'failed',
        };
        if (success) {
          updateData.transaction_id = `TXN-${Date.now()}`;
        } else {
          updateData.error_message = 'Error al procesar el pago con el proveedor';
        }

        await payment.update(updateData);
      } catch (error) {
        console.error('Error al actualizar estado del pago:', error);
      }
    }, 3000);

    res.status(201).json(payment);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/service-payments/:id/refund - reembolsar un pago
router.post('/:id/refund', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const payment = await ServicePayment.findByPk(req.params['id'] as string);
    if (!payment) {
      res.status(404).json({ error: 'Pago no encontrado' });
      return;
    }

    if (payment.status !== 'completed') {
      res.status(400).json({ error: 'Solo se pueden reembolsar pagos completados' });
      return;
    }

    await payment.update({ status: 'refunded' });
    res.json({ message: 'Pago reembolsado exitosamente', payment });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/service-payments/providers - obtener lista de proveedores por tipo de servicio
router.get('/providers/:service_type', authenticate, (req: Request, res: Response): void => {
  const { service_type } = req.params;
  const providers: Record<string, string[]> = {
    electricity: ['CFE', 'Iberdrola', 'Fibra Óptica'],
    phone: ['Telmex', 'AT&T', 'Movistar'],
    internet: ['Telmex Infinitum', 'Megacable', 'TotalPlay'],
    mobile_recharge: ['Telcel', 'Movistar', 'AT&T', 'Unefon', 'Virgin Mobile'],
    tv: ['Sky', 'Megacable', 'TotalPlay', 'StarTV'],
  };

  const serviceProviders = providers[service_type as keyof typeof providers] || [];
  res.json({ providers: serviceProviders });
});

export default router;

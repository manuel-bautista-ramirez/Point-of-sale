import { Router, Request, Response } from 'express';
import Customer from '../models/Customer';
import CustomerPayment from '../models/CustomerPayment';
import { Sale } from '../models/Sale';
import { authenticate } from '../middleware/auth';

const router = Router();

// GET /api/customers
router.get('/', authenticate, async (_req: Request, res: Response): Promise<void> => {
  try {
    const customers = await Customer.findAll({
      where: { active: true },
      order: [['name', 'ASC']],
    });
    res.json(customers);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/customers/:id
router.get('/:id', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const customer = await Customer.findByPk(req.params['id'] as string);
    if (!customer) { res.status(404).json({ error: 'Cliente no encontrado' }); return; }
    res.json(customer);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/customers
router.post('/', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    console.log('POST /api/customers - Body:', req.body);
    const customer = await Customer.create(req.body);
    res.status(201).json(customer);
  } catch (err: any) {
    console.error('Error creando cliente:', err);
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/customers/:id
router.put('/:id', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const customer = await Customer.findByPk(req.params['id'] as string);
    if (!customer) { res.status(404).json({ error: 'Cliente no encontrado' }); return; }
    await customer.update(req.body);
    res.json(customer);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/customers/:id  (soft delete)
router.delete('/:id', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const customer = await Customer.findByPk(req.params['id'] as string);
    if (!customer) { res.status(404).json({ error: 'Cliente no encontrado' }); return; }
    await customer.update({ active: false });
    res.json({ message: 'Cliente desactivado' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/customers/:id/payments  (abonos)
router.post('/:id/payments', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const customer = await Customer.findByPk(req.params['id'] as string);
    if (!customer) { res.status(404).json({ error: 'Cliente no encontrado' }); return; }

    const amount = Number(req.body.amount);
    if (isNaN(amount) || amount <= 0) {
      res.status(400).json({ error: 'Monto inválido para el abono' });
      return;
    }

    if (amount > customer.debt) {
      res.status(400).json({ error: `El monto excede la deuda actual del cliente (${customer.debt})` });
      return;
    }

    // Create payment record
    const payment = await CustomerPayment.create({
      customer_id: customer.id,
      amount,
      user_id: req.user!.id,
    });

    // Subtract from customer's debt
    await customer.update({ debt: Number(customer.debt) - amount });

    res.status(201).json({ payment, currentDebt: customer.debt });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/customers/:id/history  (sales & payments ledger)
router.get('/:id/history', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const customerId = req.params['id'] as string;
    const [sales, payments] = await Promise.all([
      Sale.findAll({ where: { customer_id: customerId }, order: [['createdAt', 'DESC']] }),
      CustomerPayment.findAll({ where: { customer_id: customerId }, order: [['createdAt', 'DESC']] }),
    ]);
    res.json({ sales, payments });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

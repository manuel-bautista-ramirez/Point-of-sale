import { Router, Request, Response } from 'express';
import { Op } from 'sequelize';
import { authenticate, requireAdmin } from '../middleware/auth';
import Supplier from '../models/Supplier';

const router = Router();

interface CreateSupplierBody {
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  taxId?: string;
  paymentTerms?: number;
  creditLimit?: number;
  notes?: string;
  status?: 'active' | 'inactive' | 'blocked';
  rating?: number;
}

// GET /api/suppliers - listar todos los proveedores
router.get('/', authenticate, async (_req: Request, res: Response): Promise<void> => {
  try {
    const suppliers = await Supplier.findAll({
      order: [['name', 'ASC']],
    });
    res.json(suppliers);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/suppliers/active - listar proveedores activos
router.get('/active', authenticate, async (_req: Request, res: Response): Promise<void> => {
  try {
    const suppliers = await Supplier.findAll({
      where: { status: 'active' },
      order: [['name', 'ASC']],
    });
    res.json(suppliers);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/suppliers/:id - obtener proveedor por ID
router.get('/:id', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const supplier = await Supplier.findByPk(req.params['id'] as string);
    if (!supplier) {
      res.status(404).json({ error: 'Proveedor no encontrado' });
      return;
    }
    res.json(supplier);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/suppliers - crear proveedor (admin)
router.post('/', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as CreateSupplierBody;

    if (!body.name) {
      res.status(400).json({ error: 'Nombre del proveedor es requerido' });
      return;
    }

    const supplier = await Supplier.create({
      name: body.name,
      contactPerson: body.contactPerson,
      phone: body.phone,
      email: body.email,
      address: body.address,
      city: body.city,
      state: body.state,
      zipCode: body.zipCode,
      taxId: body.taxId,
      paymentTerms: body.paymentTerms,
      creditLimit: body.creditLimit || 0,
      currentBalance: 0,
      notes: body.notes,
      status: body.status || 'active',
      rating: body.rating || 5,
    });

    res.status(201).json(supplier);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/suppliers/:id - actualizar proveedor (admin)
router.put('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const supplier = await Supplier.findByPk(req.params['id'] as string);
    if (!supplier) {
      res.status(404).json({ error: 'Proveedor no encontrado' });
      return;
    }

    const body = req.body as Partial<CreateSupplierBody>;
    await supplier.update({
      name: body.name ?? supplier.name,
      contactPerson: body.contactPerson ?? supplier.contactPerson,
      phone: body.phone ?? supplier.phone,
      email: body.email ?? supplier.email,
      address: body.address ?? supplier.address,
      city: body.city ?? supplier.city,
      state: body.state ?? supplier.state,
      zipCode: body.zipCode ?? supplier.zipCode,
      taxId: body.taxId ?? supplier.taxId,
      paymentTerms: body.paymentTerms ?? supplier.paymentTerms,
      creditLimit: body.creditLimit ?? supplier.creditLimit,
      notes: body.notes ?? supplier.notes,
      status: body.status ?? supplier.status,
      rating: body.rating ?? supplier.rating,
    });

    res.json(supplier);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/suppliers/:id - eliminar proveedor (admin)
router.delete('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const supplier = await Supplier.findByPk(req.params['id'] as string);
    if (!supplier) {
      res.status(404).json({ error: 'Proveedor no encontrado' });
      return;
    }

    await supplier.destroy();
    res.json({ message: 'Proveedor eliminado exitosamente' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/suppliers/:id/balance - actualizar balance (admin)
router.put('/:id/balance', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { amount } = req.body as { amount: number };
    const supplier = await Supplier.findByPk(req.params['id'] as string);
    
    if (!supplier) {
      res.status(404).json({ error: 'Proveedor no encontrado' });
      return;
    }

    const newBalance = Number(supplier.currentBalance) + amount;
    await supplier.update({ currentBalance: newBalance });

    res.json(supplier);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { sequelize } from '../config/database';
import { Sale, SaleItem } from '../models/Sale';
import SalePayment from '../models/SalePayment';
import Product from '../models/Product';
import Customer from '../models/Customer';
import { Op } from 'sequelize';

const router = Router();

// POST /api/sync/push - enviar cambios locales a la nube
router.post('/push', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const { since } = req.body;
    const sinceDate = since ? new Date(since) : new Date(Date.now() - 24 * 60 * 60 * 1000); // Últimas 24 horas por defecto

    // Obtener cambios de ventas
    const sales = await Sale.findAll({
      where: {
        createdAt: { [Op.gte]: sinceDate },
      },
      include: [
        { model: SaleItem, as: 'items' },
        { model: SalePayment, as: 'payments' },
        { model: Customer, as: 'customer' },
      ],
      order: [['createdAt', 'DESC']],
    });

    // Obtener cambios de productos
    const products = await Product.findAll({
      where: {
        updatedAt: { [Op.gte]: sinceDate },
      },
    });

    // Obtener cambios de clientes
    const customers = await Customer.findAll({
      where: {
        updatedAt: { [Op.gte]: sinceDate },
      },
    });

    res.json({
      timestamp: new Date().toISOString(),
      sales: sales.length,
      products: products.length,
      customers: customers.length,
      data: {
        sales,
        products,
        customers,
      },
    });
  } catch (err: any) {
    console.error('Error en sync push:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sync/pull - recibir cambios de la nube
router.post('/pull', authenticate, async (req: Request, res: Response): Promise<void> => {
  const transaction = await sequelize.transaction();

  try {
    const { data } = req.body;

    if (!data) {
      await transaction.commit();
      res.json({ message: 'No hay datos para sincronizar' });
      return;
    }

    let updatedSales = 0;
    let updatedProducts = 0;
    let updatedCustomers = 0;

    // Sincronizar ventas
    if (data.sales && Array.isArray(data.sales)) {
      for (const sale of data.sales) {
        const existing = await Sale.findByPk(sale.id, { transaction });
        if (existing) {
          await existing.update(sale, { transaction });
        } else {
          await Sale.create(sale, { transaction });
        }
        updatedSales++;
      }
    }

    // Sincronizar productos
    if (data.products && Array.isArray(data.products)) {
      for (const product of data.products) {
        const existing = await Product.findByPk(product.id, { transaction });
        if (existing) {
          await existing.update(product, { transaction });
        } else {
          await Product.create(product, { transaction });
        }
        updatedProducts++;
      }
    }

    // Sincronizar clientes
    if (data.customers && Array.isArray(data.customers)) {
      for (const customer of data.customers) {
        const existing = await Customer.findByPk(customer.id, { transaction });
        if (existing) {
          await existing.update(customer, { transaction });
        } else {
          await Customer.create(customer, { transaction });
        }
        updatedCustomers++;
      }
    }

    await transaction.commit();

    res.json({
      message: 'Sincronización completada',
      updated: {
        sales: updatedSales,
        products: updatedProducts,
        customers: updatedCustomers,
      },
    });
  } catch (err: any) {
    await transaction.rollback();
    console.error('Error en sync pull:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sync/status - obtener estado de sincronización
router.get('/status', authenticate, async (_req: Request, res: Response): Promise<void> => {
  try {
    const lastSync = await Sale.findOne({
      order: [['createdAt', 'DESC']],
      attributes: ['createdAt'],
    });

    res.json({
      lastSync: lastSync?.createdAt || null,
      configured: !!process.env.CLOUD_SYNC_URL,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

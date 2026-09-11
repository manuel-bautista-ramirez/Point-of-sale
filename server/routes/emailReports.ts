import { Router, Request, Response } from 'express';
import { Op } from 'sequelize';
import { authenticate, requireAdmin } from '../middleware/auth';
import { emailService } from '../services/emailService';
import { Sale, SaleItem } from '../models/Sale';
import Product from '../models/Product';

const router = Router();

interface EmailConfigBody {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

// POST /api/email-reports/config - Configurar servicio de email (admin)
router.post('/config', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const config = req.body as EmailConfigBody;

    if (!config.host || !config.port || !config.user || !config.pass || !config.from) {
      res.status(400).json({ error: 'Todos los campos son requeridos' });
      return;
    }

    emailService.configure(config);
    const testResult = await emailService.testConnection();

    if (testResult) {
      res.json({ message: 'Configuración de email exitosa', success: true });
    } else {
      res.status(400).json({ error: 'No se pudo conectar al servidor de email', success: false });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/email-reports/test - Probar envío de email (admin)
router.post('/test', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { to } = req.body as { to: string };

    if (!to) {
      res.status(400).json({ error: 'Email destino es requerido' });
      return;
    }

    const testData = {
      type: 'daily' as const,
      date: new Date().toLocaleDateString('es-MX'),
      sales: 10,
      revenue: 1500.50,
      topProducts: [
        { name: 'Producto A', quantity: 5 },
        { name: 'Producto B', quantity: 3 },
      ],
    };

    const result = await emailService.sendReportEmail(to, testData);

    if (result) {
      res.json({ message: 'Email de prueba enviado exitosamente' });
    } else {
      res.status(500).json({ error: 'Error al enviar email de prueba' });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/email-reports/send - Enviar reporte manual (admin)
router.post('/send', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { to, type, startDate, endDate } = req.body as {
      to: string;
      type: 'daily' | 'weekly' | 'monthly';
      startDate?: string;
      endDate?: string;
    };

    if (!to) {
      res.status(400).json({ error: 'Email destino es requerido' });
      return;
    }

    const now = new Date();
    let start: Date;
    let end: Date;

    if (type === 'daily') {
      start = new Date(now.setHours(0, 0, 0, 0));
      end = new Date(now.setHours(23, 59, 59, 999));
    } else if (type === 'weekly') {
      start = new Date(now.setDate(now.getDate() - 7));
      end = new Date();
    } else if (type === 'monthly') {
      start = new Date(now.setMonth(now.getMonth() - 1));
      end = new Date();
    } else {
      start = new Date(startDate || now);
      end = new Date(endDate || now);
    }

    const sales = await Sale.findAll({
      where: {
        createdAt: {
          [Op.between]: [start, end],
        },
      },
      include: [
        {
          model: SaleItem,
          as: 'items',
          include: [{ model: Product, as: 'product' }],
        },
      ],
    });

    const totalRevenue = sales.reduce((sum, sale) => sum + Number(sale.total), 0);

    const productQuantities = new Map<string, number>();
    sales.forEach((sale: any) => {
      (sale.items || []).forEach((item: any) => {
        const name = item.product?.name || 'Producto desconocido';
        productQuantities.set(name, (productQuantities.get(name) || 0) + Number(item.quantity || 0));
      });
    });

    const topProducts = Array.from(productQuantities.entries())
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const reportData = {
      type,
      date: now.toLocaleDateString('es-MX'),
      sales: sales.length,
      revenue: totalRevenue,
      topProducts,
    };

    const result = await emailService.sendReportEmail(to, reportData);

    if (result) {
      res.json({ message: 'Reporte enviado exitosamente', reportData });
    } else {
      res.status(500).json({ error: 'Error al enviar reporte' });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

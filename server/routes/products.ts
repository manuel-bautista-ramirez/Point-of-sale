import { Router, Request, Response } from 'express';
import Product from '../models/Product';
import Category from '../models/Category';
import Location from '../models/Location';
import { authenticate, requireAdmin } from '../middleware/auth';
import multer from 'multer';
import xlsx from 'xlsx';
import { Op } from 'sequelize';

interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

const router = Router();

// Configuración de multer para subida de archivos
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// GET /api/products
router.get('/', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, category_id, low_stock } = req.query;
    const where: Record<string, any> = { active: true };

    if (search)      where['name'] = { [Op.like]: `%${search}%` };
    if (category_id) where['category_id'] = category_id;
    if (low_stock === 'true') where['stock'] = { [Op.lte]: 5 };

    const products = await Product.findAll({
      where,
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'color'] }],
      order: [['name', 'ASC']],
      attributes: { exclude: ['createdAt', 'updatedAt'] },
    });
    res.json(products);
  } catch (err: any) {
    console.error('Error en GET /api/products:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/:id
router.get('/:id', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.findByPk(req.params['id'] as string, {
      include: [{ model: Category, as: 'category' }],
    });
    if (!product) { res.status(404).json({ error: 'Producto no encontrado' }); return; }
    res.json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/products  (admin only)
router.post('/', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/products/:id  (admin only)
router.put('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.findByPk(req.params['id'] as string);
    if (!product) { res.status(404).json({ error: 'Producto no encontrado' }); return; }
    await product.update(req.body);
    res.json(product);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/products/:id  (admin only — soft delete)
router.delete('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.findByPk(req.params['id'] as string);
    if (!product) { res.status(404).json({ error: 'Producto no encontrado' }); return; }
    await product.update({ active: false });
    res.json({ message: 'Producto desactivado' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/products/import  (admin only — import products from Excel)
router.post('/import', authenticate, requireAdmin, upload.single('file'), async (req: MulterRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No se proporcionó ningún archivo' });
      return;
    }

    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet);

    let imported = 0;
    let errors: string[] = [];

    for (const row of data as any[]) {
      try {
        const productData = {
          name: row['Nombre'] || row['name'] || '',
          price: parseFloat(row['Precio'] || row['price'] || '0'),
          stock: parseInt(row['Stock'] || row['stock'] || '0'),
          category_id: row['Categoria ID'] || row['category_id'] || null,
          location_id: row['Ubicacion ID'] || row['location_id'] || null,
        };

        if (!productData.name || productData.price <= 0) {
          errors.push(`Fila ${imported + 1}: Nombre o precio inválido`);
          continue;
        }

        await Product.create(productData);
        imported++;
      } catch (err: any) {
        errors.push(`Fila ${imported + 1}: ${err.message}`);
      }
    }

    res.json({
      imported,
      total: data.length,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/sync - obtener cambios de inventario desde timestamp
router.get('/sync', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const since = req.query.since as string;
    const where: Record<string, any> = { active: true };

    if (since) {
      where['updatedAt'] = { [Op.gte]: new Date(since) };
    }

    const products = await Product.findAll({
      where,
      include: [{ model: Category, as: 'category' }],
      order: [['updatedAt', 'DESC']],
      limit: 100,
    });

    res.json(products);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

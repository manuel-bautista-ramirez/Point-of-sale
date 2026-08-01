import { Router, Request, Response } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth';
import catalogService from '../services/catalogService';
import Product from '../models/Product';

const router = Router();

// GET /api/catalog/search - buscar productos en catálogo externo
router.get('/search', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const query = req.query.q as string || '';
    
    if (!catalogService.isConfigured()) {
      res.status(503).json({ error: 'Catálogo no configurado. Configura CATALOG_API_KEY en server/.env' });
      return;
    }

    const results = await catalogService.searchProducts(query);
    res.json(results);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/catalog/import - importar producto del catálogo
router.post('/import', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { catalogId } = req.body;
    
    if (!catalogService.isConfigured()) {
      res.status(503).json({ error: 'Catálogo no configurado. Configura CATALOG_API_KEY en server/.env' });
      return;
    }

    const catalogProducts = await catalogService.searchProducts('');
    const catalogProduct = catalogProducts.find(p => p.id === catalogId);
    
    if (!catalogProduct) {
      res.status(404).json({ error: 'Producto no encontrado en catálogo' });
      return;
    }

    // Verificar si el producto ya existe por código de barras
    const existing = await Product.findOne({ where: { barcode: catalogProduct.barcode } });
    if (existing) {
      res.status(400).json({ error: 'Producto ya existe en inventario' });
      return;
    }

    // Mapear y crear el producto
    const productData = catalogService.mapToProductModel(catalogProduct);
    const product = await Product.create(productData);

    res.status(201).json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/catalog/status - obtener estado del catálogo
router.get('/status', authenticate, async (_req: Request, res: Response): Promise<void> => {
  res.json({
    configured: catalogService.isConfigured(),
    apiUrl: process.env.CATALOG_API_URL || 'No configurado',
  });
});

export default router;

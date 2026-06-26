import { Router, Request, Response } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth';
import Location from '../models/Location';

const router = Router();

// GET /api/locations - obtener todas las ubicaciones
router.get('/', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const locations = await Location.findAll({
      order: [['name', 'ASC']],
    });
    res.json(locations);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/locations/:id - obtener una ubicación por ID
router.get('/:id', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const location = await Location.findByPk(req.params['id'] as string);
    if (!location) {
      res.status(404).json({ error: 'Ubicación no encontrada' });
      return;
    }
    res.json(location);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/locations - crear una nueva ubicación
router.post('/', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name,
      address,
      city,
      state,
      zip_code,
      phone,
      email,
      manager,
      is_active = true,
    } = req.body;

    if (!name) {
      res.status(400).json({ error: 'Nombre es requerido' });
      return;
    }

    const location = await Location.create({
      name,
      address,
      city,
      state,
      zip_code,
      phone,
      email,
      manager,
      is_active,
    });

    res.status(201).json(location);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/locations/:id - actualizar una ubicación
router.put('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const location = await Location.findByPk(req.params['id'] as string);
    if (!location) {
      res.status(404).json({ error: 'Ubicación no encontrada' });
      return;
    }

    const {
      name,
      address,
      city,
      state,
      zip_code,
      phone,
      email,
      manager,
      is_active,
    } = req.body;

    await location.update({
      name: name ?? location.name,
      address: address ?? location.address,
      city: city ?? location.city,
      state: state ?? location.state,
      zip_code: zip_code ?? location.zip_code,
      phone: phone ?? location.phone,
      email: email ?? location.email,
      manager: manager ?? location.manager,
      is_active: is_active !== undefined ? is_active : location.is_active,
    });

    res.json(location);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/locations/:id - eliminar una ubicación
router.delete('/:id', authenticate, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const location = await Location.findByPk(req.params['id'] as string);
    if (!location) {
      res.status(404).json({ error: 'Ubicación no encontrada' });
      return;
    }

    await location.destroy();
    res.json({ message: 'Ubicación eliminada' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

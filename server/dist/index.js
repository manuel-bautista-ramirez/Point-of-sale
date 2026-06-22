import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { sequelize } from './config/database';
import authRoutes from './routes/auth';
import productRoutes from './routes/products';
import categoryRoutes from './routes/categories';
import salesRoutes from './routes/sales';
import reportRoutes from './routes/reports';
import userRoutes from './routes/users';
import { seedAdmin } from './seeders/adminSeed';
const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/users', userRoutes);
app.get('/', (_req, res) => res.json({ message: '🚀 POS API operando correctamente' }));
const PORT = Number(process.env.PORT ?? 5000);
try {
    await sequelize.authenticate();
    console.log('✅ MySQL conectado');
    await sequelize.sync({ alter: true });
    console.log('✅ Modelos sincronizados');
    await seedAdmin();
    app.listen(PORT, () => console.log(`🚀 Servidor en http://localhost:${PORT}`));
}
catch (err) {
    console.error('❌ Error al iniciar:', err.message);
    process.exit(1);
}

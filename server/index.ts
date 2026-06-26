import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mysql from 'mysql2/promise';
import { sequelize } from './config/database';

import authRoutes     from './routes/auth';
import productRoutes  from './routes/products';
import categoryRoutes from './routes/categories';
import salesRoutes    from './routes/sales';
import reportRoutes   from './routes/reports';
import userRoutes     from './routes/users';
import invoiceRoutes   from './routes/invoices';
import promotionRoutes from './routes/promotions';
import shiftRoutes     from './routes/shifts';
import emailReportRoutes from './routes/emailReports';
import refundRoutes   from './routes/refunds';
import supplierRoutes from './routes/suppliers';
import paymentRoutes  from './routes/payments';
import paymentMethodRoutes from './routes/paymentMethods';
import locationRoutes from './routes/locations';
import servicePaymentRoutes from './routes/servicePayments';
import auditRoutes from './routes/audit';
import { seedAdmin }  from './seeders/adminSeed';
import { seedPaymentMethods } from './seeders/paymentMethodSeed';
import { seedCatalog } from './seeders/catalogSeed';

// Import models para sincronizar con BD
import Invoice, { initializeInvoiceAssociations } from './models/Invoice';
import Promotion, { initializePromotionAssociations } from './models/Promotion';
import Refund, { initializeRefundAssociations } from './models/Refund';
import CashShift from './models/CashShift';
import CashTransaction from './models/CashTransaction';
import PaymentMethod from './models/PaymentMethod';
import Location from './models/Location';
import ServicePayment from './models/ServicePayment';
import AuditLog from './models/AuditLog';

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());

app.use('/api/auth',       authRoutes);
app.use('/api/products',   productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/sales',      salesRoutes);
app.use('/api/reports',    reportRoutes);
app.use('/api/users',      userRoutes);
app.use('/api/invoices',   invoiceRoutes);
app.use('/api/promotions', promotionRoutes);
app.use('/api/shifts',     shiftRoutes);
app.use('/api/email-reports', emailReportRoutes);
app.use('/api/refunds',    refundRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/payments',  paymentRoutes);
app.use('/api/payment-methods', paymentMethodRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/service-payments', servicePaymentRoutes);
app.use('/api/audit', auditRoutes);

app.get('/', (_req, res) => res.json({ message: '🚀 POS API operando correctamente' }));

const PORT = Number(process.env.PORT ?? 5000);

try {
  // Ensure MySQL database exists
  const connection = await mysql.createConnection({
    host:     process.env.DB_HOST ?? 'localhost',
    port:     Number(process.env.DB_PORT ?? 3306),
    user:     process.env.DB_USER ?? 'root',
    password: process.env.DB_PASS ?? '',
  });
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME ?? 'pos_db'}\`;`);
  await connection.end();
  console.log('✅ Base de datos asegurada');

  await sequelize.authenticate();
  console.log('✅ MySQL conectado');
  await sequelize.sync({ alter: false });
  console.log('✅ Modelos sincronizados');
  initializeInvoiceAssociations();
  console.log('✅ Asociaciones de facturación configuradas');
  initializePromotionAssociations();
  console.log('✅ Asociaciones de promociones configuradas');
  initializeRefundAssociations();
  console.log('✅ Asociaciones de devoluciones configuradas');
  await seedAdmin();
  await seedPaymentMethods();
  await seedCatalog();
  app.listen(PORT, () => console.log(`🚀 Servidor en http://localhost:${PORT}`));
} catch (err: any) {
  console.error('❌ Error al iniciar:', err.message);
  process.exit(1);
}

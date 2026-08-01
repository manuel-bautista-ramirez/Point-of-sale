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
import customerRoutes from './routes/customers';
import businessConfigRoutes from './routes/businessConfig';
import cashDrawerRoutes from './routes/cashDrawer';
import permissionRoutes from './routes/permissions';
import scaleRoutes from './routes/scale';
import syncRoutes from './routes/sync';
import catalogRoutes from './routes/catalog';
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
import SalePayment from './models/SalePayment';
import BusinessConfig from './models/BusinessConfig';

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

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
app.use('/api/customers', customerRoutes);
app.use('/api/business-config', businessConfigRoutes);
app.use('/api/cash-drawer', cashDrawerRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/scale', scaleRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/catalog', catalogRoutes);

app.get('/', (_req, res) => res.json({ message: '🚀 POS API operando correctamente' }));

const PORT = Number(process.env.PORT ?? 5000);

// Función para validar conexión a MySQL con reintentos
async function connectToMySQLWithRetry(maxRetries = 6, retryInterval = 10000): Promise<void> {
  const dbHost = process.env.DB_HOST ?? 'localhost';
  const dbPort = Number(process.env.DB_PORT ?? 3306);
  const dbUser = process.env.DB_USER ?? 'root';
  const dbName = process.env.DB_NAME ?? 'pos_db';
  
  console.log('🔍 Iniciando validación de conexión a MySQL...');
  console.log(`   Host: ${dbHost}:${dbPort}`);
  console.log(`   Usuario: ${dbUser}`);
  console.log(`   Base de datos: ${dbName}`);
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`\n⏳ Intento ${attempt}/${maxRetries} de conexión a MySQL...`);
      
      // Intentar conexión básica a MySQL
      const connection = await mysql.createConnection({
        host: dbHost,
        port: dbPort,
        user: dbUser,
        password: process.env.DB_PASS ?? '',
        connectTimeout: 5000,
      });
      console.log('✅ Conexión básica a MySQL exitosa');
      
      // Verificar si la base de datos existe
      const [databases] = await connection.query('SHOW DATABASES');
      const dbExists = Array.isArray(databases) && 
        databases.some((db: any) => db.Database === dbName);
      
      if (!dbExists) {
        console.log(`📦 Base de datos "${dbName}" no existe. Creando...`);
        await connection.query(`CREATE DATABASE \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
        console.log(`✅ Base de datos "${dbName}" creada exitosamente`);
      } else {
        console.log(`✅ Base de datos "${dbName}" ya existe`);
      }
      
      await connection.end();
      
      // Intentar conexión con Sequelize
      console.log('🔗 Conectando con Sequelize...');
      await sequelize.authenticate();
      console.log('✅ Sequelize conectado exitosamente');
      
      // Sincronizar modelos
      console.log('🔄 Sincronizando modelos...');
      await sequelize.sync({ alter: false });
      console.log('✅ Modelos sincronizados');
      
      return; // Conexión exitosa
      
    } catch (err: any) {
      console.error(`❌ Intento ${attempt}/${maxRetries} falló: ${err.message}`);
      
      if (err.code === 'ECONNREFUSED') {
        console.error('   ❌ MySQL no está corriendo o no es accesible');
        console.error('   💡 Solución: Inicia el servicio MySQL');
      } else if (err.code === 'ER_ACCESS_DENIED_ERROR') {
        console.error('   ❌ Credenciales de MySQL incorrectas');
        console.error('   💡 Solución: Verifica DB_USER y DB_PASS en .env');
      } else if (err.code === 'ETIMEDOUT') {
        console.error('   ❌ Timeout de conexión a MySQL');
        console.error('   💡 Solución: Verifica que MySQL esté corriendo y el host sea correcto');
      } else if (err.code === 'ENOTFOUND') {
        console.error('   ❌ Host de MySQL no encontrado');
        console.error('   💡 Solución: Verifica DB_HOST en .env');
      } else {
        console.error(`   ❌ Error: ${err.code || 'DESCONOCIDO'}`);
      }
      
      if (attempt < maxRetries) {
        console.log(`⏰ Reintentando en ${retryInterval / 1000} segundos...`);
        await new Promise(resolve => setTimeout(resolve, retryInterval));
      }
    }
  }
  
  throw new Error(`❌ No se pudo conectar a MySQL después de ${maxRetries} intentos`);
}

// Función principal de inicio
async function startServer() {
  try {
    // Conectar a MySQL con reintentos
    await connectToMySQLWithRetry();
    
    // Configurar asociaciones
    initializeInvoiceAssociations();
    console.log('✅ Asociaciones de facturación configuradas');
    initializePromotionAssociations();
    console.log('✅ Asociaciones de promociones configuradas');
    initializeRefundAssociations();
    console.log('✅ Asociaciones de devoluciones configuradas');
    
    // Seeders
    await seedAdmin();
    await seedPaymentMethods();
    await seedCatalog();
    
    // Iniciar servidor
    app.listen(PORT, () => {
      console.log(`\n🚀 Servidor iniciado exitosamente en http://localhost:${PORT}`);
      console.log('✅ Sistema POS listo para usar\n');
    });
    
  } catch (err: any) {
    console.error('\n❌ Error fatal al iniciar el servidor:');
    console.error(`   ${err.message}`);
    console.error('\n📋 Checklist de solución de problemas:');
    console.error('   1. Verifica que MySQL esté corriendo');
    console.error('   2. Verifica las credenciales en server/.env');
    console.error('   3. Verifica que el puerto 3306 esté disponible');
    console.error('   4. Verifica que el usuario de MySQL tenga permisos\n');
    process.exit(1);
  }
}

// Iniciar servidor
startServer();

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function addSalePayments() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASS ?? '',
    database: process.env.DB_NAME ?? 'pos_db',
  });

  try {
    console.log('Verificando si existe tabla sale_payments...');
    const [tables] = await connection.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = 'pos_db' 
      AND TABLE_NAME = 'sale_payments'
    `);

    if (Array.isArray(tables) && tables.length === 0) {
      console.log('Creando tabla sale_payments...');
      await connection.query(`
        CREATE TABLE sale_payments (
          id INT AUTO_INCREMENT PRIMARY KEY,
          sale_id INT NOT NULL,
          payment_type ENUM('cash', 'card', 'credit', 'dollars', 'voucher', 'cheque', 'transfer') NOT NULL,
          amount DECIMAL(10, 2) NOT NULL,
          exchange_rate DECIMAL(10, 4) NULL,
          reference VARCHAR(100) NULL,
          user_id INT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
        )
      `);
      console.log('✅ Tabla sale_payments creada');
    } else {
      console.log('ℹ️  Tabla sale_payments ya existe');
    }

    console.log('Actualizando ENUM de payment_method en sales...');
    await connection.query(`
      ALTER TABLE sales 
      MODIFY COLUMN payment_method ENUM('cash', 'card', 'credit', 'mixed') 
      DEFAULT 'cash'
    `);
    console.log('✅ ENUM de payment_method actualizado');

    console.log('\n✅ Migración completada exitosamente');
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

addSalePayments()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));

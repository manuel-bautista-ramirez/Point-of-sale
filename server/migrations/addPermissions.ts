import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function addPermissions() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASS ?? '',
    database: process.env.DB_NAME ?? 'pos_db',
  });

  try {
    console.log('Verificando si existe tabla permissions...');
    const [tables] = await connection.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = 'pos_db' 
      AND TABLE_NAME = 'permissions'
    `);

    if (Array.isArray(tables) && tables.length === 0) {
      console.log('Creando tabla permissions...');
      await connection.query(`
        CREATE TABLE permissions (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          module ENUM('pos', 'products', 'customers', 'reports', 'admin', 'shifts', 'invoices', 'refunds') NOT NULL,
          actions JSON NOT NULL DEFAULT (JSON_ARRAY()),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);
      console.log('✅ Tabla permissions creada');
    } else {
      console.log('ℹ️  Tabla permissions ya existe');
    }

    console.log('\n✅ Migración completada exitosamente');
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

addPermissions()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));

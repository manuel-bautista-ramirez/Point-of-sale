import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function addBusinessConfig() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASS ?? '',
    database: process.env.DB_NAME ?? 'pos_db',
  });

  try {
    console.log('Verificando si existe tabla business_config...');
    const [tables] = await connection.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = 'pos_db' 
      AND TABLE_NAME = 'business_config'
    `);

    if (Array.isArray(tables) && tables.length === 0) {
      console.log('Creando tabla business_config...');
      await connection.query(`
        CREATE TABLE business_config (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(150) NOT NULL,
          address TEXT NULL,
          phone VARCHAR(20) NULL,
          rfc VARCHAR(13) NULL,
          logo TEXT NULL,
          ticket_width INT DEFAULT 58,
          ticket_footer TEXT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
      console.log('✅ Tabla business_config creada');
    } else {
      console.log('ℹ️  Tabla business_config ya existe');
    }

    console.log('\n✅ Migración completada exitosamente');
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

addBusinessConfig()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));

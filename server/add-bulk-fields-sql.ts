import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function addBulkFields() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASS ?? '',
    database: process.env.DB_NAME ?? 'pos_db',
  });

  try {
    console.log('Verificando si existe columna is_bulk...');
    const [columns] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'pos_db' 
      AND TABLE_NAME = 'products' 
      AND COLUMN_NAME = 'is_bulk'
    `);

    if (Array.isArray(columns) && columns.length === 0) {
      console.log('Agregando columna is_bulk...');
      await connection.query(`
        ALTER TABLE products 
        ADD COLUMN is_bulk BOOLEAN DEFAULT FALSE
      `);
      console.log('✅ Columna is_bulk agregada');
    } else {
      console.log('ℹ️  Columna is_bulk ya existe');
    }

    console.log('Verificando si existe columna unit...');
    const [columns2] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'pos_db' 
      AND TABLE_NAME = 'products' 
      AND COLUMN_NAME = 'unit'
    `);

    if (Array.isArray(columns2) && columns2.length === 0) {
      console.log('Agregando columna unit...');
      await connection.query(`
        ALTER TABLE products 
        ADD COLUMN unit VARCHAR(20) DEFAULT 'pieza'
      `);
      console.log('✅ Columna unit agregada');
    } else {
      console.log('ℹ️  Columna unit ya existe');
    }

    console.log('\n✅ Migración completada exitosamente');
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

addBulkFields()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));

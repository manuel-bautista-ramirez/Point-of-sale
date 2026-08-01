import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function addLocationToUsers() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASS ?? '',
    database: process.env.DB_NAME ?? 'pos_db',
  });

  try {
    console.log('Verificando si existe columna location_id en users...');
    const [columns] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'pos_db' 
      AND TABLE_NAME = 'users' 
      AND COLUMN_NAME = 'location_id'
    `);

    if (Array.isArray(columns) && columns.length === 0) {
      console.log('Agregando columna location_id a users...');
      await connection.query(`
        ALTER TABLE users 
        ADD COLUMN location_id INT NULL
      `);
      console.log('✅ Columna location_id agregada');
    } else {
      console.log('ℹ️  Columna location_id ya existe');
    }

    console.log('\n✅ Migración completada exitosamente');
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

addLocationToUsers()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function addTimestampsToBusinessConfig() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASS ?? '',
    database: process.env.DB_NAME ?? 'pos_db',
  });

  try {
    console.log('Agregando columnas de timestamps a business_config...');
    
    // Verificar si la columna createdAt existe
    const [columns] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'pos_db' 
      AND TABLE_NAME = 'business_config' 
      AND COLUMN_NAME = 'created_at'
    `);
    
    if (Array.isArray(columns) && columns.length === 0) {
      await connection.query(`
        ALTER TABLE business_config 
        ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      `);
      console.log('✅ Columna created_at agregada');
    } else {
      console.log('ℹ️  Columna created_at ya existe');
    }
    
    // Verificar si la columna updatedAt existe
    const [updateColumns] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'pos_db' 
      AND TABLE_NAME = 'business_config' 
      AND COLUMN_NAME = 'updated_at'
    `);
    
    if (Array.isArray(updateColumns) && updateColumns.length === 0) {
      await connection.query(`
        ALTER TABLE business_config 
        ADD COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      `);
      console.log('✅ Columna updated_at agregada');
    } else {
      console.log('ℹ️  Columna updated_at ya existe');
    }
    
    console.log('\n✅ Migración completada exitosamente');
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

addTimestampsToBusinessConfig()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));

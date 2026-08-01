import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function updateLogoField() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASS ?? '',
    database: process.env.DB_NAME ?? 'pos_db',
  });

  try {
    console.log('Actualizando campo logo a LONGTEXT...');
    await connection.query(`
      ALTER TABLE business_config 
      MODIFY COLUMN logo LONGTEXT NULL
    `);
    console.log('✅ Campo logo actualizado a LONGTEXT');
    console.log('\n✅ Migración completada exitosamente');
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

updateLogoField()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));

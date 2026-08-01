import { up } from './migrations/addBulkProductFields';
import { sequelize } from './config/database';

async function runMigration() {
  try {
    console.log('Conectando a la base de datos...');
    await sequelize.authenticate();
    console.log('Conexión establecida.');
    
    console.log('Ejecutando migración addBulkProductFields...');
    await up();
    console.log('Migración completada exitosamente.');
    
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('Error ejecutando migración:', error);
    await sequelize.close();
    process.exit(1);
  }
}

runMigration();

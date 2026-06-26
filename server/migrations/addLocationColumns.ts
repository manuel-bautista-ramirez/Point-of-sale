import { sequelize } from '../config/database';

async function addLocationColumns() {
  try {
    console.log('🔄 Iniciando migración de columnas location_id...');
    
    await sequelize.authenticate();
    console.log('✅ Conectado a la base de datos');
    
    // Verificar y agregar location_id a products
    const [productsColumns] = await sequelize.query(`
      SHOW COLUMNS FROM products LIKE 'location_id';
    `);
    if ((productsColumns as any[]).length === 0) {
      await sequelize.query(`
        ALTER TABLE products ADD COLUMN location_id INT NULL AFTER category_id;
      `);
      console.log('✅ Columna location_id agregada a products');
    } else {
      console.log('ℹ️ Columna location_id ya existe en products');
    }
    
    // Verificar y agregar location_id a sales
    const [salesColumns] = await sequelize.query(`
      SHOW COLUMNS FROM sales LIKE 'location_id';
    `);
    if ((salesColumns as any[]).length === 0) {
      await sequelize.query(`
        ALTER TABLE sales ADD COLUMN location_id INT NULL AFTER shift_id;
      `);
      console.log('✅ Columna location_id agregada a sales');
    } else {
      console.log('ℹ️ Columna location_id ya existe en sales');
    }
    
    // Verificar y agregar location_id a cash_shifts
    const [shiftsColumns] = await sequelize.query(`
      SHOW COLUMNS FROM cash_shifts LIKE 'location_id';
    `);
    if ((shiftsColumns as any[]).length === 0) {
      await sequelize.query(`
        ALTER TABLE cash_shifts ADD COLUMN location_id INT NULL AFTER user_id;
      `);
      console.log('✅ Columna location_id agregada a cash_shifts');
    } else {
      console.log('ℹ️ Columna location_id ya existe en cash_shifts');
    }
    
    console.log('✅ Migración completada exitosamente');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error en la migración:', err);
    process.exit(1);
  }
}

addLocationColumns();

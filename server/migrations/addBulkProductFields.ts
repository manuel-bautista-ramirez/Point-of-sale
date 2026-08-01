import { sequelize } from '../config/database';

export async function up() {
  await sequelize.getQueryInterface().addColumn('products', 'is_bulk', {
    type: sequelize.Sequelize.BOOLEAN,
    defaultValue: false,
    allowNull: false,
  });
  
  await sequelize.getQueryInterface().addColumn('products', 'unit', {
    type: sequelize.Sequelize.STRING(20),
    defaultValue: 'pieza',
    allowNull: false,
  });
}

export async function down() {
  await sequelize.getQueryInterface().removeColumn('products', 'is_bulk');
  await sequelize.getQueryInterface().removeColumn('products', 'unit');
}

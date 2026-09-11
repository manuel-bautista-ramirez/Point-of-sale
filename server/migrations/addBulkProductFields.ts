import { sequelize } from '../config/database';

import { DataTypes } from 'sequelize';

export async function up() {
  await sequelize.getQueryInterface().addColumn('products', 'is_bulk', {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false,
  });

  await sequelize.getQueryInterface().addColumn('products', 'unit', {
    type: DataTypes.STRING(20),
    defaultValue: 'pieza',
    allowNull: false,
  });
}

export async function down() {
  await sequelize.getQueryInterface().removeColumn('products', 'is_bulk');
  await sequelize.getQueryInterface().removeColumn('products', 'unit');
}

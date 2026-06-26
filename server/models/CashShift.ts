import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional, ForeignKey,
} from 'sequelize';
import { sequelize } from '../config/database';
import User from './User';
import Location from './Location';

class CashShift extends Model<InferAttributes<CashShift>, InferCreationAttributes<CashShift>> {
  declare id:              CreationOptional<number>;
  declare user_id:         ForeignKey<User['id']>;
  declare location_id:     ForeignKey<Location['id']> | null;
  declare initialCash:     number;
  declare cashSales:       CreationOptional<number>;
  declare cardSales:       CreationOptional<number>;
  declare creditSales:     CreationOptional<number>;
  declare cashEntries:     CreationOptional<number>;
  declare cashWithdrawals: CreationOptional<number>;
  declare finalCash:       CreationOptional<number | null>;
  declare expectedCash:    CreationOptional<number | null>;
  declare difference:      CreationOptional<number | null>;
  declare closeNotes:      CreationOptional<string>;
  declare closedAt:        CreationOptional<Date | null>;
  declare createdAt:       CreationOptional<Date>;
  declare updatedAt:       CreationOptional<Date>;
}

CashShift.init(
  {
    id:              { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id:         { type: DataTypes.INTEGER, allowNull: false },
    location_id:     { type: DataTypes.INTEGER, allowNull: true },
    initialCash:     { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'initial_cash' },
    cashSales:       { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'cash_sales' },
    cardSales:       { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'card_sales' },
    creditSales:     { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'credit_sales' },
    cashEntries:     { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'cash_entries' },
    cashWithdrawals: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'cash_withdrawals' },
    finalCash:       { type: DataTypes.DECIMAL(10, 2), allowNull: true, field: 'final_cash' },
    expectedCash:    { type: DataTypes.DECIMAL(10, 2), allowNull: true, field: 'expected_cash' },
    difference:      { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    closeNotes:      { type: DataTypes.TEXT, allowNull: true, field: 'close_notes' },
    closedAt:        { type: DataTypes.DATE, allowNull: true, field: 'closed_at' },
    createdAt:       DataTypes.DATE,
    updatedAt:       DataTypes.DATE,
  },
  { sequelize, tableName: 'cash_shifts', timestamps: true }
);

CashShift.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
CashShift.belongsTo(Location, { foreignKey: 'location_id', as: 'location' });

export default CashShift;

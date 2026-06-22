import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional, ForeignKey,
} from 'sequelize';
import { sequelize } from '../config/database';
import CashShift from './CashShift';
import User from './User';

class CashTransaction extends Model<InferAttributes<CashTransaction>, InferCreationAttributes<CashTransaction>> {
  declare id:          CreationOptional<number>;
  declare shift_id:    ForeignKey<CashShift['id']>;
  declare type:        'entry' | 'withdrawal';
  declare amount:      number;
  declare description: string;
  declare user_id:     ForeignKey<User['id']>;
  declare createdAt:   CreationOptional<Date>;
}

CashTransaction.init(
  {
    id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    shift_id:    { type: DataTypes.INTEGER, allowNull: false },
    type:        { type: DataTypes.ENUM('entry', 'withdrawal'), allowNull: false },
    amount:      { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    description: { type: DataTypes.STRING(255), allowNull: false },
    user_id:     { type: DataTypes.INTEGER, allowNull: false },
    createdAt:   DataTypes.DATE,
  },
  { sequelize, tableName: 'cash_transactions', timestamps: true, updatedAt: false }
);

CashTransaction.belongsTo(CashShift, { foreignKey: 'shift_id', as: 'shift' });
CashTransaction.belongsTo(User,      { foreignKey: 'user_id',  as: 'user' });

export default CashTransaction;

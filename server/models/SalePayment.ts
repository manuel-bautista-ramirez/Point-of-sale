import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional, ForeignKey,
} from 'sequelize';
import { sequelize } from '../config/database';
import User from './User';

export type PaymentType = 'cash' | 'card' | 'credit' | 'dollars' | 'voucher' | 'cheque' | 'transfer';

class SalePayment extends Model<InferAttributes<SalePayment>, InferCreationAttributes<SalePayment>> {
  declare id:            CreationOptional<number>;
  declare sale_id:       ForeignKey<number>;
  declare paymentType:   PaymentType;
  declare amount:         number;
  declare exchangeRate:  CreationOptional<number | null>;
  declare reference:     CreationOptional<string | null>;
  declare user_id:       ForeignKey<User['id']> | null;
  declare createdAt:     CreationOptional<Date>;
}

SalePayment.init(
  {
    id:            { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    sale_id:       { type: DataTypes.INTEGER, allowNull: false },
    paymentType:   { type: DataTypes.ENUM('cash', 'card', 'credit', 'dollars', 'voucher', 'cheque', 'transfer'), allowNull: false, field: 'payment_type' },
    amount:        { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    exchangeRate:  { type: DataTypes.DECIMAL(10, 4), allowNull: true, field: 'exchange_rate' },
    reference:     { type: DataTypes.STRING(100), allowNull: true },
    user_id:       { type: DataTypes.INTEGER, allowNull: true },
    createdAt:     { type: DataTypes.DATE, field: 'created_at' },
  },
  { sequelize, tableName: 'sale_payments', timestamps: false }
);

SalePayment.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

export default SalePayment;

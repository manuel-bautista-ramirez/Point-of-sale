import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional, ForeignKey,
} from 'sequelize';
import { sequelize } from '../config/database';
import { Sale } from './Sale';
import User from './User';

export type RefundStatus = 'pending' | 'approved' | 'rejected' | 'completed';
export type RefundReason = 'defective' | 'wrong_item' | 'customer_request' | 'other';

class Refund extends Model<InferAttributes<Refund>, InferCreationAttributes<Refund>> {
  declare id:              CreationOptional<number>;
  declare sale_id:         ForeignKey<Sale['id']>;
  declare user_id:         ForeignKey<User['id']>;
  declare reason:          RefundReason;
  declare reasonDetails:   CreationOptional<string | null>;
  declare status:          CreationOptional<RefundStatus>;
  declare refundAmount:    number;
  declare refundMethod:    CreationOptional<'cash' | 'card' | 'store_credit'>;
  declare approvedBy:       ForeignKey<User['id']> | null;
  declare approvedAt:       CreationOptional<Date>;
  declare completedAt:      CreationOptional<Date>;
  declare notes:           CreationOptional<string>;
  declare createdAt:       CreationOptional<Date>;
  declare updatedAt:       CreationOptional<Date>;
}

Refund.init(
  {
    id:              { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    sale_id:         { type: DataTypes.INTEGER, allowNull: false },
    user_id:         { type: DataTypes.INTEGER, allowNull: false },
    reason:          { type: DataTypes.STRING(50), allowNull: false },
    reasonDetails:   { type: DataTypes.TEXT, allowNull: true },
    status:          { type: DataTypes.STRING(20), defaultValue: 'pending' },
    refundAmount:    { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    refundMethod:    { type: DataTypes.STRING(20), allowNull: true },
    approvedBy:      { type: DataTypes.INTEGER, allowNull: true },
    approvedAt:      { type: DataTypes.DATE, allowNull: true },
    completedAt:     { type: DataTypes.DATE, allowNull: true },
    notes:           { type: DataTypes.TEXT, allowNull: true },
    createdAt:       { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updatedAt:       { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'refunds',
    timestamps: false,
    indexes: [
      { fields: ['sale_id'] },
      { fields: ['user_id'] },
      { fields: ['status'] },
    ]
  }
);

export function initializeRefundAssociations() {
  Refund.belongsTo(Sale, { foreignKey: 'sale_id', as: 'sale', constraints: false });
  Refund.belongsTo(User, { foreignKey: 'user_id', as: 'user', constraints: false });
  Refund.belongsTo(User, { foreignKey: 'approvedBy', as: 'approver', constraints: false });
}

export default Refund;

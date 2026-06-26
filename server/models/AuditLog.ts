import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional, ForeignKey,
} from 'sequelize';
import { sequelize } from '../config/database';
import User from './User';

export type AuditAction = 
  | 'login'
  | 'logout'
  | 'create'
  | 'update'
  | 'delete'
  | 'sale'
  | 'refund'
  | 'shift_open'
  | 'shift_close'
  | 'payment'
  | 'invoice'
  | 'service_payment'
  | 'export'
  | 'other';

export type AuditEntity = 
  | 'user'
  | 'product'
  | 'category'
  | 'sale'
  | 'shift'
  | 'invoice'
  | 'promotion'
  | 'supplier'
  | 'payment_method'
  | 'location'
  | 'service_payment'
  | 'other';

class AuditLog extends Model<InferAttributes<AuditLog>, InferCreationAttributes<AuditLog>> {
  declare id: CreationOptional<number>;
  declare user_id: ForeignKey<User['id']>;
  declare action: AuditAction;
  declare entity: AuditEntity;
  declare entity_id: number | null;
  declare details: string | null;
  declare ip_address: string | null;
  declare user_agent: string | null;
  declare status: 'success' | 'failure';
  declare error_message: string | null;
  declare createdAt: CreationOptional<Date>;
}

AuditLog.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    action: {
      type: DataTypes.ENUM(
        'login', 'logout', 'create', 'update', 'delete',
        'sale', 'refund', 'shift_open', 'shift_close',
        'payment', 'invoice', 'service_payment', 'export', 'other'
      ),
      allowNull: false,
    },
    entity: {
      type: DataTypes.ENUM(
        'user', 'product', 'category', 'sale', 'shift',
        'invoice', 'promotion', 'supplier', 'payment_method',
        'location', 'service_payment', 'other'
      ),
      allowNull: false,
    },
    entity_id: { type: DataTypes.INTEGER, allowNull: true },
    details: { type: DataTypes.TEXT, allowNull: true },
    ip_address: { type: DataTypes.STRING(45), allowNull: true },
    user_agent: { type: DataTypes.TEXT, allowNull: true },
    status: {
      type: DataTypes.ENUM('success', 'failure'),
      defaultValue: 'success',
    },
    error_message: { type: DataTypes.TEXT, allowNull: true },
    createdAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'audit_logs', timestamps: true, updatedAt: false }
);

AuditLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(AuditLog, { foreignKey: 'user_id', as: 'auditLogs' });

export default AuditLog;

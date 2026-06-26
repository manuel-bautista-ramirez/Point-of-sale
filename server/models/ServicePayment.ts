import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional, ForeignKey,
} from 'sequelize';
import { sequelize } from '../config/database';
import User from './User';

export type ServiceType = 'electricity' | 'phone' | 'internet' | 'mobile_recharge' | 'tv';

export type ServiceStatus = 'pending' | 'completed' | 'failed' | 'refunded';

class ServicePayment extends Model<InferAttributes<ServicePayment>, InferCreationAttributes<ServicePayment>> {
  declare id: CreationOptional<number>;
  declare user_id: ForeignKey<User['id']>;
  declare service_type: ServiceType;
  declare service_provider: string;
  declare account_number: string;
  declare amount: number;
  declare status: ServiceStatus;
  declare transaction_id: string | null;
  declare reference: string | null;
  declare commission: CreationOptional<number>;
  declare error_message: CreationOptional<string>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

ServicePayment.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    service_type: {
      type: DataTypes.ENUM('electricity', 'phone', 'internet', 'mobile_recharge', 'tv'),
      allowNull: false,
    },
    service_provider: { type: DataTypes.STRING(100), allowNull: false },
    account_number: { type: DataTypes.STRING(50), allowNull: false },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    status: {
      type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'),
      defaultValue: 'pending',
    },
    transaction_id: { type: DataTypes.STRING(100), allowNull: true },
    reference: { type: DataTypes.STRING(100), allowNull: true },
    commission: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    error_message: { type: DataTypes.TEXT, allowNull: true },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'service_payments', timestamps: true }
);

ServicePayment.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(ServicePayment, { foreignKey: 'user_id', as: 'servicePayments' });

export default ServicePayment;

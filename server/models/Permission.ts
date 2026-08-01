import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional, ForeignKey,
} from 'sequelize';
import { sequelize } from '../config/database';
import User from './User';

export type PermissionModule = 'pos' | 'products' | 'customers' | 'reports' | 'admin' | 'shifts' | 'invoices' | 'refunds';
export type PermissionAction = 'read' | 'create' | 'update' | 'delete';

class Permission extends Model<InferAttributes<Permission>, InferCreationAttributes<Permission>> {
  declare id:          CreationOptional<number>;
  declare user_id:     ForeignKey<User['id']>;
  declare module:      PermissionModule;
  declare actions:     string; // JSON string of actions: ["read", "create", "update", "delete"]
  declare createdAt:   CreationOptional<Date>;
  declare updatedAt:   CreationOptional<Date>;
}

Permission.init(
  {
    id:        { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id:   { type: DataTypes.INTEGER, allowNull: false },
    module:    { type: DataTypes.ENUM('pos', 'products', 'customers', 'reports', 'admin', 'shifts', 'invoices', 'refunds'), allowNull: false },
    actions:   { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'permissions', timestamps: true }
);

Permission.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(Permission, { foreignKey: 'user_id', as: 'permissions' });

export default Permission;

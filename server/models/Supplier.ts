import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional,
} from 'sequelize';
import { sequelize } from '../config/database';

export type SupplierStatus = 'active' | 'inactive' | 'blocked';

class Supplier extends Model<InferAttributes<Supplier>, InferCreationAttributes<Supplier>> {
  declare id:              CreationOptional<number>;
  declare name:            string;
  declare contactPerson:   CreationOptional<string>;
  declare phone:           CreationOptional<string>;
  declare email:           CreationOptional<string>;
  declare address:         CreationOptional<string>;
  declare city:            CreationOptional<string>;
  declare state:           CreationOptional<string>;
  declare zipCode:         CreationOptional<string>;
  declare taxId:           CreationOptional<string>;
  declare paymentTerms:    CreationOptional<number>;
  declare creditLimit:     CreationOptional<number>;
  declare currentBalance:  CreationOptional<number>;
  declare notes:           CreationOptional<string>;
  declare status:          CreationOptional<SupplierStatus>;
  declare rating:          CreationOptional<number>;
  declare createdAt:       CreationOptional<Date>;
  declare updatedAt:       CreationOptional<Date>;
}

Supplier.init(
  {
    id:              { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name:            { type: DataTypes.STRING(150), allowNull: false },
    contactPerson:   { type: DataTypes.STRING(100), allowNull: true },
    phone:           { type: DataTypes.STRING(20), allowNull: true },
    email:           { type: DataTypes.STRING(100), allowNull: true },
    address:         { type: DataTypes.STRING(200), allowNull: true },
    city:            { type: DataTypes.STRING(100), allowNull: true },
    state:           { type: DataTypes.STRING(100), allowNull: true },
    zipCode:         { type: DataTypes.STRING(20), allowNull: true, field: 'zip_code' },
    taxId:           { type: DataTypes.STRING(50), allowNull: true, field: 'tax_id' },
    paymentTerms:    { type: DataTypes.INTEGER, allowNull: true, field: 'payment_terms' },
    creditLimit:     { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'credit_limit' },
    currentBalance:  { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'current_balance' },
    notes:           { type: DataTypes.TEXT, allowNull: true },
    status:          { type: DataTypes.ENUM('active', 'inactive', 'blocked'), defaultValue: 'active' },
    rating:          { type: DataTypes.INTEGER, defaultValue: 5 },
    createdAt:       DataTypes.DATE,
    updatedAt:       DataTypes.DATE,
  },
  { sequelize, tableName: 'suppliers', timestamps: true }
);

export default Supplier;

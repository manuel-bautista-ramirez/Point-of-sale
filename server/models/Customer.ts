import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional,
} from 'sequelize';
import { sequelize } from '../config/database';

class Customer extends Model<InferAttributes<Customer>, InferCreationAttributes<Customer>> {
  declare id:          CreationOptional<number>;
  declare name:        string;
  declare phone:       CreationOptional<string | null>;
  declare creditLimit: CreationOptional<number>;
  declare debt:        CreationOptional<number>;
  declare active:      CreationOptional<boolean>;
  declare createdAt:   CreationOptional<Date>;
  declare updatedAt:   CreationOptional<Date>;
}

Customer.init(
  {
    id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name:        { type: DataTypes.STRING(150), allowNull: false },
    phone:       { type: DataTypes.STRING(20), allowNull: true },
    creditLimit: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'credit_limit' },
    debt:        { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    active:      { type: DataTypes.BOOLEAN, defaultValue: true },
    createdAt:   DataTypes.DATE,
    updatedAt:   DataTypes.DATE,
  },
  { sequelize, tableName: 'customers', timestamps: true }
);

export default Customer;

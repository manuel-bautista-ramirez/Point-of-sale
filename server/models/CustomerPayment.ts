import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional, ForeignKey,
} from 'sequelize';
import { sequelize } from '../config/database';
import Customer from './Customer';
import User from './User';

class CustomerPayment extends Model<InferAttributes<CustomerPayment>, InferCreationAttributes<CustomerPayment>> {
  declare id:          CreationOptional<number>;
  declare customer_id: ForeignKey<Customer['id']>;
  declare amount:      number;
  declare user_id:     ForeignKey<User['id']>;
  declare createdAt:   CreationOptional<Date>;
}

CustomerPayment.init(
  {
    id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    customer_id: { type: DataTypes.INTEGER, allowNull: false },
    amount:      { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    user_id:     { type: DataTypes.INTEGER, allowNull: false },
    createdAt:   DataTypes.DATE,
  },
  { sequelize, tableName: 'customer_payments', timestamps: true, updatedAt: false }
);

CustomerPayment.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });
CustomerPayment.belongsTo(User,     { foreignKey: 'user_id',     as: 'user' });

export default CustomerPayment;

import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional, ForeignKey,
} from 'sequelize';
import { sequelize } from '../config/database';
import User from './User';
import Product from './Product';
import Customer from './Customer';
import CashShift from './CashShift';
import SalePayment from './SalePayment';
import Location from './Location';

export type PaymentMethod = 'cash' | 'card' | 'credit' | 'mixed';

class Sale extends Model<InferAttributes<Sale>, InferCreationAttributes<Sale>> {
  declare id:            CreationOptional<number>;
  declare subtotal:      number;
  declare tax:           CreationOptional<number>;
  declare total:         number;
  declare paymentMethod: CreationOptional<PaymentMethod>;
  declare amountPaid:    CreationOptional<number>;
  declare change:        CreationOptional<number>;
  declare notes:         CreationOptional<string>;
  declare discount:      CreationOptional<number>;
  declare promoCode:     CreationOptional<string | null>;
  declare promotion_id:  CreationOptional<number | null>;
  declare user_id:       ForeignKey<User['id']> | null;
  declare customer_id:   ForeignKey<Customer['id']> | null;
  declare shift_id:      ForeignKey<CashShift['id']> | null;
  declare location_id:   ForeignKey<Location['id']> | null;
  declare items?:        SaleItem[];
  declare createdAt:     CreationOptional<Date>;
  declare updatedAt:     CreationOptional<Date>;
}

Sale.init(
  {
    id:            { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    subtotal:      { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    tax:           { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    total:         { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    paymentMethod: { type: DataTypes.ENUM('cash', 'card', 'credit', 'mixed'), defaultValue: 'cash', field: 'payment_method' },
    amountPaid:    { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'amount_paid' },
    change:        { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    notes:         { type: DataTypes.TEXT, defaultValue: '' },
    discount:      { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    promoCode:     { type: DataTypes.STRING(50), allowNull: true, field: 'promo_code' },
    promotion_id:  { type: DataTypes.INTEGER, allowNull: true },
    user_id:       { type: DataTypes.INTEGER, allowNull: true },
    customer_id:   { type: DataTypes.INTEGER, allowNull: true },
    shift_id:      { type: DataTypes.INTEGER, allowNull: true },
    location_id:   { type: DataTypes.INTEGER, allowNull: true },
    createdAt:     DataTypes.DATE,
    updatedAt:     DataTypes.DATE,
  },
  { sequelize, tableName: 'sales', timestamps: true }
);

// ─── SaleItem ─────────────────────────────────────────────────────────────────

class SaleItem extends Model<InferAttributes<SaleItem>, InferCreationAttributes<SaleItem>> {
  declare id:        CreationOptional<number>;
  declare quantity:  number;
  declare unitPrice: number;
  declare subtotal:  number;
  declare sale_id:   ForeignKey<Sale['id']>;
  declare product_id:ForeignKey<Product['id']>;
}

SaleItem.init(
  {
    id:        { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    quantity:  { type: DataTypes.INTEGER, allowNull: false },
    unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'unit_price' },
    subtotal:  { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    sale_id:   { type: DataTypes.INTEGER, allowNull: false },
    product_id:{ type: DataTypes.INTEGER, allowNull: false },
  },
  { sequelize, tableName: 'sale_items', timestamps: false }
);

// Associations
Sale.belongsTo(User,      { foreignKey: 'user_id',     as: 'user' });
Sale.belongsTo(Customer,  { foreignKey: 'customer_id', as: 'customer' });
Sale.belongsTo(CashShift, { foreignKey: 'shift_id',    as: 'shift' });
Sale.belongsTo(Location,  { foreignKey: 'location_id', as: 'location' });
Sale.hasMany(SaleItem,    { foreignKey: 'sale_id',     as: 'items' });
Sale.hasMany(SalePayment, { foreignKey: 'sale_id',    as: 'payments' });

SaleItem.belongsTo(Sale,    { foreignKey: 'sale_id' });
SaleItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

export { Sale, SaleItem };

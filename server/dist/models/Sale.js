import { DataTypes, Model, } from 'sequelize';
import { sequelize } from '../config/database';
import User from './User';
import Product from './Product';
import Customer from './Customer';
import CashShift from './CashShift';
import SalePayment from './SalePayment';
import Location from './Location';
class Sale extends Model {
}
Sale.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    tax: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    paymentMethod: { type: DataTypes.ENUM('cash', 'card', 'credit', 'mixed'), defaultValue: 'cash', field: 'payment_method' },
    amountPaid: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'amount_paid' },
    change: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    notes: { type: DataTypes.TEXT, defaultValue: '' },
    discount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    promoCode: { type: DataTypes.STRING(50), allowNull: true, field: 'promo_code' },
    promotion_id: { type: DataTypes.INTEGER, allowNull: true },
    user_id: { type: DataTypes.INTEGER, allowNull: true },
    customer_id: { type: DataTypes.INTEGER, allowNull: true },
    shift_id: { type: DataTypes.INTEGER, allowNull: true },
    location_id: { type: DataTypes.INTEGER, allowNull: true },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
}, { sequelize, tableName: 'sales', timestamps: true });
// ─── SaleItem ─────────────────────────────────────────────────────────────────
class SaleItem extends Model {
}
SaleItem.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'unit_price' },
    subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    sale_id: { type: DataTypes.INTEGER, allowNull: false },
    product_id: { type: DataTypes.INTEGER, allowNull: false },
}, { sequelize, tableName: 'sale_items', timestamps: false });
// Associations
Sale.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Sale.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });
Sale.belongsTo(CashShift, { foreignKey: 'shift_id', as: 'shift' });
Sale.belongsTo(Location, { foreignKey: 'location_id', as: 'location' });
Sale.hasMany(SaleItem, { foreignKey: 'sale_id', as: 'items' });
Sale.hasMany(SalePayment, { foreignKey: 'sale_id', as: 'payments' });
SaleItem.belongsTo(Sale, { foreignKey: 'sale_id' });
SaleItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
export { Sale, SaleItem };

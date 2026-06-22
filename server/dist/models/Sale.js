import { DataTypes, Model, } from 'sequelize';
import { sequelize } from '../config/database';
import User from './User';
import Product from './Product';
class Sale extends Model {
}
Sale.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    tax: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    paymentMethod: { type: DataTypes.ENUM('cash', 'card'), defaultValue: 'cash', field: 'payment_method' },
    amountPaid: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'amount_paid' },
    change: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    notes: { type: DataTypes.TEXT, defaultValue: '' },
    user_id: { type: DataTypes.INTEGER, allowNull: true },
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
Sale.hasMany(SaleItem, { foreignKey: 'sale_id', as: 'items' });
SaleItem.belongsTo(Sale, { foreignKey: 'sale_id' });
SaleItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
export { Sale, SaleItem };

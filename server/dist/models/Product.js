import { DataTypes, Model, } from 'sequelize';
import { sequelize } from '../config/database';
import Category from './Category';
class Product extends Model {
}
Product.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    cost: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    minStock: { type: DataTypes.INTEGER, defaultValue: 5, field: 'min_stock' },
    barcode: { type: DataTypes.STRING(50), allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    category_id: { type: DataTypes.INTEGER, allowNull: true },
    location_id: { type: DataTypes.INTEGER, allowNull: true },
    active: { type: DataTypes.BOOLEAN, defaultValue: true },
    isBulk: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_bulk' },
    unit: { type: DataTypes.STRING(20), defaultValue: 'pieza' },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
}, { sequelize, tableName: 'products', timestamps: true });
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });
Category.hasMany(Product, { foreignKey: 'category_id', as: 'products' });
// Product.belongsTo(Location, { foreignKey: 'location_id', as: 'location' });
// Location.hasMany(Product, { foreignKey: 'location_id', as: 'products' });
export default Product;

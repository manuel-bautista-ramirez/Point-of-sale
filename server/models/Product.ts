import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional, ForeignKey,
} from 'sequelize';
import { sequelize } from '../config/database';
import Category from './Category';
import Location from './Location';

class Product extends Model<InferAttributes<Product>, InferCreationAttributes<Product>> {
  declare id:          CreationOptional<number>;
  declare name:        string;
  declare price:       number;
  declare cost:        CreationOptional<number>;
  declare stock:       number;
  declare minStock:    CreationOptional<number>;
  declare barcode:     CreationOptional<string>;
  declare description: CreationOptional<string>;
  declare category_id: ForeignKey<Category['id']> | null;
  declare category?:   Category;
  declare location_id: ForeignKey<Location['id']> | null;
  declare active:      CreationOptional<boolean>;
  declare isBulk:      CreationOptional<boolean | null>;
  declare unit:        CreationOptional<string | null>;
  declare createdAt:   CreationOptional<Date>;
  declare updatedAt:   CreationOptional<Date>;
}

Product.init(
  {
    id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name:        { type: DataTypes.STRING(150), allowNull: false },
    price:       { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    cost:        { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    stock:       { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    minStock:    { type: DataTypes.INTEGER, defaultValue: 5, field: 'min_stock' },
    barcode:     { type: DataTypes.STRING(50), allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    category_id: { type: DataTypes.INTEGER, allowNull: true },
    location_id: { type: DataTypes.INTEGER, allowNull: true },
    active:      { type: DataTypes.BOOLEAN, defaultValue: true },
    isBulk:      { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_bulk' },
    unit:        { type: DataTypes.STRING(20), defaultValue: 'pieza' },
    createdAt:   DataTypes.DATE,
    updatedAt:   DataTypes.DATE,
  },
  { sequelize, tableName: 'products', timestamps: true }
);

Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });
Category.hasMany(Product, { foreignKey: 'category_id', as: 'products' });
// Product.belongsTo(Location, { foreignKey: 'location_id', as: 'location' });
// Location.hasMany(Product, { foreignKey: 'location_id', as: 'products' });

export default Product;

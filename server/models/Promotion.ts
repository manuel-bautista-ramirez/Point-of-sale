import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional, ForeignKey,
} from 'sequelize';
import { sequelize } from '../config/database';
import Product from './Product';
import Category from './Category';

export type PromotionType = 'product' | 'category' | 'volume' | 'promo_code';
export type DiscountType = 'percent' | 'fixed';

class Promotion extends Model<InferAttributes<Promotion>, InferCreationAttributes<Promotion>> {
  declare id:            CreationOptional<number>;
  declare name:          string;
  declare description:   CreationOptional<string>;
  declare type:          PromotionType;
  declare discountType:  DiscountType;
  declare discountValue: number;
  declare product_id:    ForeignKey<Product['id']> | null;
  declare category_id:   ForeignKey<Category['id']> | null;
  declare minQuantity:   CreationOptional<number | null>;
  declare promoCode:     CreationOptional<string | null>;
  declare startDate:     CreationOptional<Date | null>;
  declare endDate:       CreationOptional<Date | null>;
  declare active:        CreationOptional<boolean>;
  declare maxUses:       CreationOptional<number | null>;
  declare usedCount:     CreationOptional<number>;
  declare createdAt:     CreationOptional<Date>;
  declare updatedAt:     CreationOptional<Date>;
}

Promotion.init(
  {
    id:            { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name:          { type: DataTypes.STRING(150), allowNull: false },
    description:   { type: DataTypes.TEXT, allowNull: true },
    type:          { type: DataTypes.ENUM('product', 'category', 'volume', 'promo_code'), allowNull: false },
    discountType:  { type: DataTypes.ENUM('percent', 'fixed'), allowNull: false, field: 'discount_type' },
    discountValue: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'discount_value' },
    product_id:    { type: DataTypes.INTEGER, allowNull: true },
    category_id:   { type: DataTypes.INTEGER, allowNull: true },
    minQuantity:   { type: DataTypes.INTEGER, allowNull: true, field: 'min_quantity' },
    promoCode:     { type: DataTypes.STRING(50), allowNull: true, unique: true, field: 'promo_code' },
    startDate:     { type: DataTypes.DATE, allowNull: true, field: 'start_date' },
    endDate:       { type: DataTypes.DATE, allowNull: true, field: 'end_date' },
    active:        { type: DataTypes.BOOLEAN, defaultValue: true },
    maxUses:       { type: DataTypes.INTEGER, allowNull: true, field: 'max_uses' },
    usedCount:     { type: DataTypes.INTEGER, defaultValue: 0, field: 'used_count' },
    createdAt:     DataTypes.DATE,
    updatedAt:     DataTypes.DATE,
  },
  { sequelize, tableName: 'promotions', timestamps: true }
);

export function initializePromotionAssociations() {
  Promotion.belongsTo(Product,  { foreignKey: 'product_id',  as: 'product' });
  Promotion.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });
}

export default Promotion;

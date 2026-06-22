import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional,
} from 'sequelize';
import { sequelize } from '../config/database';

class Category extends Model<InferAttributes<Category>, InferCreationAttributes<Category>> {
  declare id:        CreationOptional<number>;
  declare name:      string;
  declare color:     CreationOptional<string>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Category.init(
  {
    id:        { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name:      { type: DataTypes.STRING(100), allowNull: false },
    color:     { type: DataTypes.STRING(20), defaultValue: '#6366f1' },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'categories', timestamps: true }
);

export default Category;

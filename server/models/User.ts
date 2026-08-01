import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional, ForeignKey,
} from 'sequelize';
import { sequelize } from '../config/database';
import Location from './Location';

export type UserRole = 'admin' | 'cajero';

class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id:        CreationOptional<number>;
  declare name:      string;
  declare email:     string;
  declare password:  string;
  declare role:      CreationOptional<UserRole>;
  declare active:    CreationOptional<boolean>;
  declare location_id: ForeignKey<Location['id']> | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

User.init(
  {
    id:        { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name:      { type: DataTypes.STRING(100), allowNull: false },
    email:     { type: DataTypes.STRING(150), allowNull: false, unique: true },
    password:  { type: DataTypes.STRING(255), allowNull: false },
    role:      { type: DataTypes.ENUM('admin', 'cajero'), defaultValue: 'cajero' },
    active:    { type: DataTypes.BOOLEAN, defaultValue: true },
    location_id: { type: DataTypes.INTEGER, allowNull: true },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'users', timestamps: true }
);

User.belongsTo(Location, { foreignKey: 'location_id', as: 'location' });

export default User;

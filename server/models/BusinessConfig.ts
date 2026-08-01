import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional,
} from 'sequelize';
import { sequelize } from '../config/database';

class BusinessConfig extends Model<InferAttributes<BusinessConfig>, InferCreationAttributes<BusinessConfig>> {
  declare id:              CreationOptional<number>;
  declare name:            string;
  declare address:         CreationOptional<string>;
  declare phone:           CreationOptional<string>;
  declare rfc:             CreationOptional<string>;
  declare logo:            CreationOptional<string>;
  declare ticketWidth:     CreationOptional<number>;
  declare ticketFooter:    CreationOptional<string>;
  declare createdAt:       CreationOptional<Date>;
  declare updatedAt:       CreationOptional<Date>;
}

BusinessConfig.init(
  {
    id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name:        { type: DataTypes.STRING(150), allowNull: false },
    address:     { type: DataTypes.TEXT, allowNull: true },
    phone:       { type: DataTypes.STRING(20), allowNull: true },
    rfc:         { type: DataTypes.STRING(13), allowNull: true },
    logo:        { type: DataTypes.TEXT('long'), allowNull: true },
    ticketWidth: { type: DataTypes.INTEGER, defaultValue: 58, field: 'ticket_width' },
    ticketFooter:{ type: DataTypes.TEXT, allowNull: true, field: 'ticket_footer' },
    createdAt:   { type: DataTypes.DATE, field: 'created_at' },
    updatedAt:   { type: DataTypes.DATE, field: 'updated_at' },
  },
  { sequelize, tableName: 'business_config', timestamps: true }
);

export default BusinessConfig;

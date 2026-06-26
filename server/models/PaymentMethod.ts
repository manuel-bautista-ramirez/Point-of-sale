import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';

export type PaymentMethodType = 'cash' | 'card' | 'mercado_pago_qr' | 'mercado_pago_link';

class PaymentMethod extends Model {
  declare id: number;
  declare name: string;
  declare type: PaymentMethodType;
  declare enabled: boolean;
  declare config: any;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

PaymentMethod.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('cash', 'card', 'mercado_pago_qr', 'mercado_pago_link'),
      allowNull: false,
      unique: true,
    },
    enabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    config: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'payment_methods',
    timestamps: true,
  }
);

export default PaymentMethod;

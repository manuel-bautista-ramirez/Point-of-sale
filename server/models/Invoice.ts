import {
  DataTypes, Model,
  InferAttributes, InferCreationAttributes, CreationOptional, ForeignKey,
} from 'sequelize';
import { sequelize } from '../config/database';
import { Sale } from './Sale';
import User from './User';

export type InvoiceStatus = 'draft' | 'issued' | 'cancelled' | 'error';

class Invoice extends Model<InferAttributes<Invoice>, InferCreationAttributes<Invoice>> {
  declare id:              CreationOptional<number>;
  declare folio:           CreationOptional<string>;      // Número de factura
  declare serie:           CreationOptional<string>;      // Serie de factura
  declare rfcEmisor:       string;                         // RFC de la empresa
  declare nombreEmisor:    string;                         // Nombre empresa
  declare rfcReceptor:     CreationOptional<string>;       // RFC cliente
  declare nombreReceptor:  CreationOptional<string>;       // Nombre cliente
  declare status:          CreationOptional<InvoiceStatus>;// Estado
  declare xmlData:         CreationOptional<string>;       // XML CFDI
  declare certificado:     CreationOptional<string>;       // Certificado digital
  declare noCertificado:   CreationOptional<string>;       // Número de certificado
  declare timbreFiscal:    CreationOptional<string>;       // UUID del timbre
  declare selloDigital:    CreationOptional<string>;       // Sello del SAT
  declare fechaEmision:    CreationOptional<Date>;         // Fecha emisión
  declare fechaCancelacion:CreationOptional<Date>;         // Fecha cancelación
  declare sale_id:         ForeignKey<Sale['id']>;
  declare user_id:         ForeignKey<User['id']> | null;
  declare createdAt:       CreationOptional<Date>;
  declare updatedAt:       CreationOptional<Date>;
}

Invoice.init(
  {
    id:              { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    folio:           { type: DataTypes.STRING(50), unique: true, allowNull: true, field: 'folio' },
    serie:           { type: DataTypes.STRING(25), defaultValue: 'POS', field: 'serie' },
    rfcEmisor:       { type: DataTypes.STRING(13), allowNull: false, field: 'rfc_emisor' },
    nombreEmisor:    { type: DataTypes.STRING(254), allowNull: false, field: 'nombre_emisor' },
    rfcReceptor:     { type: DataTypes.STRING(13), allowNull: true, field: 'rfc_receptor' },
    nombreReceptor:  { type: DataTypes.STRING(254), allowNull: true, field: 'nombre_receptor' },
    status:          { type: DataTypes.ENUM('draft', 'issued', 'cancelled', 'error'), defaultValue: 'draft' },
    xmlData:         { type: DataTypes.TEXT, allowNull: true, field: 'xml_data' },
    certificado:     { type: DataTypes.TEXT, allowNull: true },
    noCertificado:   { type: DataTypes.STRING(20), allowNull: true, field: 'no_certificado' },
    timbreFiscal:    { type: DataTypes.STRING(36), allowNull: true, field: 'timbre_fiscal' },
    selloDigital:    { type: DataTypes.TEXT, allowNull: true, field: 'sello_digital' },
    fechaEmision:    { type: DataTypes.DATE, allowNull: true, field: 'fecha_emision' },
    fechaCancelacion:{ type: DataTypes.DATE, allowNull: true, field: 'fecha_cancelacion' },
    sale_id:         { type: DataTypes.INTEGER, allowNull: false, unique: true },
    user_id:         { type: DataTypes.INTEGER, allowNull: true },
    createdAt:       DataTypes.DATE,
    updatedAt:       DataTypes.DATE,
  },
  { sequelize, tableName: 'invoices', timestamps: true }
);

// Lazy associations - se establecerán después de que todos los modelos carguen
export function initializeInvoiceAssociations() {
  Invoice.belongsTo(Sale, { foreignKey: 'sale_id', as: 'sale' });
  Invoice.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
}

export default Invoice;

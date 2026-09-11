import { Router, Request, Response } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth';
import Invoice from '../models/Invoice';
import { Sale, SaleItem } from '../models/Sale';
import Customer from '../models/Customer';
import User from '../models/User';
import Product from '../models/Product';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// ─── GET /invoices - Obtener todas las facturas ────────────────────────────────

router.get('/', authenticate, requireAdmin, async (req: Request, res: Response) => {
  try {
    const invoices = await Invoice.findAll({
      include: [
        { model: Sale, as: 'sale', include: ['items', 'customer'] },
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] }
      ],
      order: [['createdAt', 'DESC']],
      limit: 100
    });

    res.json(invoices);
  } catch (error) {
    console.error('Error fetching invoices:', error);
    res.status(500).json({ error: 'Error fetching invoices' });
  }
});

// ─── GET /invoices/:id - Obtener factura por ID ───────────────────────────────

router.get('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const invoice = await Invoice.findByPk(Number(id), {
      include: [
        { model: Sale, as: 'sale', include: ['items', 'customer'] },
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] }
      ]
    });

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.json(invoice);
  } catch (error) {
    console.error('Error fetching invoice:', error);
    res.status(500).json({ error: 'Error fetching invoice' });
  }
});

// ─── POST /invoices - Crear/Emitir factura ────────────────────────────────────

interface IssueInvoiceRequest {
  sale_id: number;
  rfc_receptor?: string;
  nombre_receptor?: string;
}

router.post('/', authenticate, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { sale_id, rfc_receptor, nombre_receptor } = req.body as IssueInvoiceRequest;

    // Validar que existe la venta
    const sale = await Sale.findByPk(sale_id, {
      include: [
        { model: SaleItem, as: 'items', include: [{ model: Product, as: 'product' }] },
        { model: Customer, as: 'customer' },
        { model: User, as: 'user' }
      ]
    }) as any;

    if (!sale) {
      return res.status(404).json({ error: 'Sale not found' });
    }

    // Verificar que no exista factura para esta venta
    const existingInvoice = await Invoice.findOne({ where: { sale_id } });
    if (existingInvoice) {
      return res.status(400).json({ error: 'Invoice already exists for this sale' });
    }

    // Datos del emisor (empresa) - En producción, esto vendría de configuración
    const rfcEmisor = 'XXX010101ABC';  // RFC ficticio
    const nombreEmisor = 'Tu Negocio S.A. de C.V.';

    // Datos del receptor (cliente)
    const rfcReceptor = rfc_receptor || 'XAXX010101000';
    const nombreReceptor = nombre_receptor || sale.customer?.name || 'Cliente General';

    // Generar folio único
    const folio = String(await getNextInvoiceFolio());
    const serie = 'POS';

    // Generar XML CFDI versión 4.0
    const xmlContent = generateCFDI({
      folio,
      serie,
      rfcEmisor,
      nombreEmisor,
      rfcReceptor,
      nombreReceptor,
      sale: sale as any,
      timestamp: new Date(),
    });

    // Crear registro de factura
    const invoice = await Invoice.create({
      folio,
      serie,
      rfcEmisor,
      nombreEmisor,
      rfcReceptor,
      nombreReceptor,
      status: 'issued',
      xmlData: xmlContent,
      sale_id,
      user_id: req.user?.id || null,
      fechaEmision: new Date(),
    } as any);

    res.status(201).json(invoice);
  } catch (error) {
    console.error('Error creating invoice:', error);
    res.status(500).json({ error: 'Error creating invoice' });
  }
});

// ─── GET /invoices/:id/xml - Descargar XML ────────────────────────────────────

router.get('/:id/xml', authenticate, async (req: Request, res: Response) => {
  try {
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const invoice = await Invoice.findByPk(idParam);

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Content-Disposition', `attachment; filename="factura_${invoice.folio}.xml"`);
    res.send(invoice.xmlData);
  } catch (error) {
    console.error('Error downloading XML:', error);
    res.status(500).json({ error: 'Error downloading XML' });
  }
});

// ─── DELETE /invoices/:id - Cancelar factura ──────────────────────────────────

router.delete('/:id', authenticate, requireAdmin, async (req: Request, res: Response) => {
  try {
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const invoice = await Invoice.findByPk(idParam);

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    await invoice.update({
      status: 'cancelled',
      fechaCancelacion: new Date()
    } as any);

    res.json({ message: 'Invoice cancelled successfully', invoice });
  } catch (error) {
    console.error('Error cancelling invoice:', error);
    res.status(500).json({ error: 'Error cancelling invoice' });
  }
});

// ─── Helper Functions ──────────────────────────────────────────────────────────

async function getNextInvoiceFolio(): Promise<number> {
  const lastInvoice = await Invoice.findOne({
    order: [['id', 'DESC']],
    attributes: ['folio']
  });

  if (!lastInvoice || !lastInvoice.folio) {
    return 1;
  }

  return parseInt(lastInvoice.folio) + 1;
}

interface CFDIParams {
  folio: string;
  serie: string;
  rfcEmisor: string;
  nombreEmisor: string;
  rfcReceptor: string;
  nombreReceptor: string;
  sale: any;
  timestamp: Date;
}

function generateCFDI(params: CFDIParams): string {
  const {
    folio,
    serie,
    rfcEmisor,
    nombreEmisor,
    rfcReceptor,
    nombreReceptor,
    sale,
    timestamp,
  } = params;

  // Generar timestamp en formato ISO
  const fecha = timestamp.toISOString();

  // Calcular totales
  const subtotal = parseFloat(String(sale.subtotal));
  const impuestos = parseFloat(String(sale.tax)) || subtotal * 0.16;
  const total = parseFloat(String(sale.total));

  // Generar UUID para folio fiscal
  const folio_fiscal = uuidv4();

  // Conceptos (artículos vendidos)
  const conceptos = (sale.items || []).map((item: any) => ({
    Concepto: {
      '@claveProdServ': '01010101',  // Clave genérica
      '@claveUnidad': 'H87',          // Pieza
      '@cantidad': String(item.quantity),
      '@descripcion': item.product?.name || 'Producto',
      '@valorUnitario': String(item.unitPrice),
      '@importe': String(item.subtotal),
      '@descuento': '0',
    }
  }));

  // Estructura XML CFDI 4.0
  const xmlStructure = {
    'Comprobante': {
      '@version': '4.0',
      '@serie': serie,
      '@folio': folio,
      '@fecha': fecha,
      '@sello': 'SelloDigitalDelSAT',
      '@noCertificado': '20001000000200000453',
      '@certificado': 'MIIF...',  // Certificado base64
      '@subTotal': String(subtotal),
      '@impuestos': String(impuestos),
      '@total': String(total),
      '@tipoDeComprobante': 'I',  // Ingreso
      '@metodoPago': 'PUE',       // Pago único en efectivo
      '@LugarExpedicion': '64000',  // CP Chihuahua (ejemplo)

      Emisor: {
        '@rfc': rfcEmisor,
        '@nombre': nombreEmisor,
        '@regimenFiscal': '601',  // General
      },

      Receptor: {
        '@rfc': rfcReceptor,
        '@nombre': nombreReceptor,
        '@usoCFDI': 'P01',  // Por Pagar
      },

      Conceptos: conceptos,

      Impuestos: {
        '@totalImpuestosTrasladados': String(impuestos),
        ImpuestoTraslado: {
          '@impuesto': '002',  // IVA
          '@tasa': '0.16',
          '@importe': String(impuestos),
        }
      },

      TimbreFiscalDigital: {
        '@version': '1.1',
        '@UUID': folio_fiscal,
        '@FechaTimbrado': fecha,
        '@noCertificadoSAT': '20001000000200000453',
        '@selloSAT': 'SelloDelSAT',
      }
    }
  };

  // Convertir a XML string (simplificado)
  return generateXMLString(xmlStructure);
}

function generateXMLString(obj: any): string {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<Comprobante ';

  // Atributos del root
  Object.keys(obj.Comprobante).forEach(key => {
    if (key.startsWith('@')) {
      xml += `${key.substring(1)}="${obj.Comprobante[key]}" `;
    }
  });
  xml += '>\n';

  // Emisor
  xml += '  <Emisor ';
  Object.keys(obj.Comprobante.Emisor).forEach(key => {
    if (key.startsWith('@')) {
      xml += `${key.substring(1)}="${obj.Comprobante.Emisor[key]}" `;
    }
  });
  xml += '/>\n';

  // Receptor
  xml += '  <Receptor ';
  Object.keys(obj.Comprobante.Receptor).forEach(key => {
    if (key.startsWith('@')) {
      xml += `${key.substring(1)}="${obj.Comprobante.Receptor[key]}" `;
    }
  });
  xml += '/>\n';

  // Conceptos
  xml += '  <Conceptos>\n';
  obj.Comprobante.Conceptos.forEach((item: any) => {
    xml += '    <Concepto ';
    Object.keys(item.Concepto).forEach(key => {
      if (key.startsWith('@')) {
        xml += `${key.substring(1)}="${item.Concepto[key]}" `;
      }
    });
    xml += '/>\n';
  });
  xml += '  </Conceptos>\n';

  // Impuestos
  xml += '  <Impuestos ';
  xml += `totalImpuestosTrasladados="${obj.Comprobante.Impuestos['@totalImpuestosTrasladados']}">\n`;
  xml += '    <Traslado ';
  Object.keys(obj.Comprobante.Impuestos.ImpuestoTraslado).forEach(key => {
    if (key.startsWith('@')) {
      xml += `${key.substring(1)}="${obj.Comprobante.Impuestos.ImpuestoTraslado[key]}" `;
    }
  });
  xml += '/>\n';
  xml += '  </Impuestos>\n';

  // Timbre Fiscal
  xml += '  <TimbreFiscalDigital ';
  Object.keys(obj.Comprobante.TimbreFiscalDigital).forEach(key => {
    if (key.startsWith('@')) {
      xml += `${key.substring(1)}="${obj.Comprobante.TimbreFiscalDigital[key]}" `;
    }
  });
  xml += '/>\n';

  xml += '</Comprobante>';

  return xml;
}

export default router;

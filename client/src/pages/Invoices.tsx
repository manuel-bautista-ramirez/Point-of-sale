import { useEffect, useState } from 'react';
import api from '../api/axios';
import { FileText, Download, X, Plus, Loader } from 'lucide-react';
import './Invoices.css';

interface Invoice {
  id: number;
  folio: string;
  serie: string;
  rfcEmisor: string;
  nombreEmisor: string;
  rfcReceptor: string;
  nombreReceptor: string;
  status: 'draft' | 'issued' | 'cancelled' | 'error';
  xmlData: string;
  timbreFiscal: string;
  sale_id: number;
  createdAt: string;
  updatedAt: string;
  sale?: {
    id: number;
    total: number | string;
    subtotal: number | string;
    tax: number | string;
  };
}

interface Sale {
  id: number;
  total: number | string;
  subtotal: number | string;
  tax: number | string;
  createdAt: string;
  customer?: {
    id: number;
    name: string;
    email: string;
  };
}

const fmt = (n: number | string | undefined | null) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(n ?? 0));

export default function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedSaleId, setSelectedSaleId] = useState<number | null>(null);
  const [rfcReceptor, setRfcReceptor] = useState('');
  const [nombreReceptor, setNombreReceptor] = useState('');
  const [issuingInvoice, setIssuingInvoice] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [invRes, salesRes] = await Promise.all([
        api.get('/invoices'),
        api.get('/sales?limit=100'),
      ]);
      const invList: Invoice[] = invRes.data;
      const salesList: Sale[] = Array.isArray(salesRes.data)
        ? salesRes.data
        : salesRes.data.data ?? [];
      const invoicedIds = new Set(invList.map(inv => inv.sale_id));
      setInvoices(invList);
      setSales(salesList.filter(s => !invoicedIds.has(s.id)));
    } catch (error) {
      console.error('Error loading invoices/sales:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleIssueInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSaleId) return;

    setIssuingInvoice(true);
    try {
      const response = await api.post('/invoices', {
        sale_id: selectedSaleId,
        rfc_receptor: rfcReceptor || undefined,
        nombre_receptor: nombreReceptor || undefined,
      });

      setInvoices([response.data, ...invoices]);
      setShowModal(false);
      setSelectedSaleId(null);
      setRfcReceptor('');
      setNombreReceptor('');
      loadData();
    } catch (error: any) {
      console.error('Error issuing invoice:', error);
      alert('Error al emitir factura: ' + (error.response?.data?.error || error.message));
    } finally {
      setIssuingInvoice(false);
    }
  };

  const handleDownloadXML = async (invoiceId: number, folio: string) => {
    try {
      const response = await api.get(`/invoices/${invoiceId}/xml`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `factura_${folio}.xml`);
      document.body.appendChild(link);
      link.click();
      link.parentElement?.removeChild(link);
    } catch (error) {
      console.error('Error downloading XML:', error);
      alert('Error al descargar XML');
    }
  };

  const handleCancelInvoice = async (invoiceId: number) => {
    if (!confirm('¿Deseas cancelar esta factura?')) return;

    try {
      await api.delete(`/invoices/${invoiceId}`);
      setInvoices(invoices.map((inv) => (inv.id === invoiceId ? { ...inv, status: 'cancelled' } : inv)));
      setShowDetails(false);
    } catch (error) {
      console.error('Error cancelling invoice:', error);
      alert('Error al cancelar factura');
    }
  };

  if (loading) {
    return (
      <div className="invoices-container">
        <div className="loading-spinner">
          <Loader className="spinner-icon" />
          <p>Cargando facturas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="invoices-container">
      <div className="invoices-header">
        <div className="header-title">
          <FileText className="icon" />
          <h1>Facturación Electrónica (CFDI)</h1>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Emitir Factura
        </button>
      </div>

      {/* Tabla de Facturas */}
      <div className="invoices-table-container">
        <table className="invoices-table">
          <thead>
            <tr>
              <th>Folio</th>
              <th>RFC Receptor</th>
              <th>Cliente</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length > 0 ? (
              invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="folio">
                    {invoice.serie}-{invoice.folio}
                  </td>
                  <td>{invoice.rfcReceptor}</td>
                  <td>{invoice.nombreReceptor}</td>
                  <td className="amount">{fmt(invoice.sale?.total)}</td>
                  <td>
                    <span className={`status ${invoice.status}`}>{invoice.status}</span>
                  </td>
                  <td>{new Date(invoice.createdAt).toLocaleDateString()}</td>
                  <td className="actions">
                    <button
                      className="btn-icon"
                      onClick={() => {
                        setSelectedInvoice(invoice);
                        setShowDetails(true);
                      }}
                      title="Ver detalles"
                    >
                      👁️
                    </button>
                    {invoice.status === 'issued' && (
                      <button
                        className="btn-icon"
                        onClick={() => handleDownloadXML(invoice.id, invoice.folio)}
                        title="Descargar XML"
                      >
                        <Download size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="empty-state">
                  No hay facturas emitidas
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal: Emitir Factura */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Emitir Factura Electrónica</h2>
              <button className="btn-close" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleIssueInvoice} className="form">
              <div className="form-group">
                <label>Venta a Facturar</label>
                <select
                  value={selectedSaleId || ''}
                  onChange={(e) => setSelectedSaleId(parseInt(e.target.value))}
                  required
                  className="input"
                >
                  <option value="">Selecciona una venta</option>
                  {sales.map((sale) => (
                    <option key={sale.id} value={sale.id}>
                      Venta #{sale.id} - {fmt(sale.total)} - {new Date(sale.createdAt).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>RFC del Receptor (Opcional)</label>
                <input
                  type="text"
                  value={rfcReceptor}
                  onChange={(e) => setRfcReceptor(e.target.value.toUpperCase())}
                  placeholder="p.ej. XAXX010101000"
                  className="input"
                  maxLength={13}
                />
              </div>

              <div className="form-group">
                <label>Nombre del Receptor (Opcional)</label>
                <input
                  type="text"
                  value={nombreReceptor}
                  onChange={(e) => setNombreReceptor(e.target.value)}
                  placeholder="Nombre completo del cliente"
                  className="input"
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={issuingInvoice}>
                  {issuingInvoice ? (
                    <>
                      <Loader className="spinner-inline" /> Emitiendo...
                    </>
                  ) : (
                    'Emitir Factura'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Detalles de Factura */}
      {showDetails && selectedInvoice && (
        <div className="modal-overlay" onClick={() => setShowDetails(false)}>
          <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalles de Factura {selectedInvoice.serie}-{selectedInvoice.folio}</h2>
              <button className="btn-close" onClick={() => setShowDetails(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="invoice-details">
              <div className="details-section">
                <h3>Emisor</h3>
                <p>
                  <strong>RFC:</strong> {selectedInvoice.rfcEmisor}
                </p>
                <p>
                  <strong>Nombre:</strong> {selectedInvoice.nombreEmisor}
                </p>
              </div>

              <div className="details-section">
                <h3>Receptor</h3>
                <p>
                  <strong>RFC:</strong> {selectedInvoice.rfcReceptor}
                </p>
                <p>
                  <strong>Nombre:</strong> {selectedInvoice.nombreReceptor}
                </p>
              </div>

              <div className="details-section">
                <h3>Información Fiscal</h3>
                <p>
                  <strong>Estado:</strong> <span className={`status ${selectedInvoice.status}`}>{selectedInvoice.status}</span>
                </p>
                <p>
                  <strong>Fecha de Emisión:</strong> {new Date(selectedInvoice.createdAt).toLocaleString()}
                </p>
                {selectedInvoice.timbreFiscal && (
                  <p>
                    <strong>UUID Timbre:</strong> {selectedInvoice.timbreFiscal}
                  </p>
                )}
              </div>

              <div className="details-section">
                <h3>Importe</h3>
                <p>
                  <strong>Total:</strong> {fmt(selectedInvoice.sale?.total)}
                </p>
              </div>
            </div>

            <div className="modal-actions">
              {selectedInvoice.status === 'issued' && (
                <button className="btn-primary" onClick={() => handleDownloadXML(selectedInvoice.id, selectedInvoice.folio)}>
                  <Download size={16} /> Descargar XML
                </button>
              )}
              {selectedInvoice.status === 'issued' && (
                <button className="btn-danger" onClick={() => handleCancelInvoice(selectedInvoice.id)}>
                  Cancelar Factura
                </button>
              )}
              <button className="btn-secondary" onClick={() => setShowDetails(false)}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

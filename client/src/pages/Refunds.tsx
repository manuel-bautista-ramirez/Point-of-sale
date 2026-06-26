import { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle, XCircle, DollarSign, AlertTriangle, Plus, Eye } from 'lucide-react';
import api from '../api/axios';
import './Refunds.css';

export default function Refunds() {
  const [refunds, setRefunds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedSaleId, setSelectedSaleId] = useState<number | null>(null);
  const [reason, setReason] = useState<'defective' | 'wrong_item' | 'customer_request' | 'other'>('defective');
  const [reasonDetails, setReasonDetails] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [refundMethod, setRefundMethod] = useState<'cash' | 'card' | 'store_credit'>('cash');
  const [submitting, setSubmitting] = useState(false);
  const [selectedRefund, setSelectedRefund] = useState<any>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    loadRefunds();
  }, []);

  const loadRefunds = async () => {
    try {
      const { data } = await api.get('/refunds');
      setRefunds(data);
    } catch (error) {
      console.error('Error loading refunds:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSaleId || !refundAmount) return;

    setSubmitting(true);
    try {
      await api.post('/refunds', {
        sale_id: selectedSaleId,
        reason,
        reasonDetails,
        refundAmount: parseFloat(refundAmount),
        refundMethod,
      });
      setShowModal(false);
      setSelectedSaleId(null);
      setReasonDetails('');
      setRefundAmount('');
      loadRefunds();
    } catch (error: any) {
      alert('Error al crear devolución: ' + (error.response?.data?.error || error.message));
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      await api.put(`/refunds/${id}/approve`);
      loadRefunds();
    } catch (error: any) {
      alert('Error al aprobar devolución: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleReject = async (id: number) => {
    const notes = prompt('Motivo del rechazo:');
    if (!notes) return;
    try {
      await api.put(`/refunds/${id}/reject`, { notes });
      loadRefunds();
    } catch (error: any) {
      alert('Error al rechazar devolución: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleComplete = async (id: number) => {
    try {
      await api.put(`/refunds/${id}/complete`);
      loadRefunds();
    } catch (error: any) {
      alert('Error al completar devolución: ' + (error.response?.data?.error || error.message));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#f59e0b';
      case 'approved': return '#10b981';
      case 'rejected': return '#ef4444';
      case 'completed': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendiente';
      case 'approved': return 'Aprobada';
      case 'rejected': return 'Rechazada';
      case 'completed': return 'Completada';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="refunds-container">
        <div className="loading-spinner">
          <RefreshCw className="spinner-icon" />
          <p>Cargando devoluciones...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="refunds-container">
      <div className="refunds-header">
        <div className="header-title">
          <DollarSign className="icon" />
          <h1>Devoluciones y Notas de Crédito</h1>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Nueva Devolución
        </button>
      </div>

      <div className="refunds-table-container">
        <table className="refunds-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Venta</th>
              <th>Cliente</th>
              <th>Razón</th>
              <th>Monto</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {refunds.length > 0 ? (
              refunds.map((refund) => (
                <tr key={refund.id}>
                  <td>#{refund.id}</td>
                  <td>#{refund.sale_id}</td>
                  <td>{refund.sale?.customer?.name || 'N/A'}</td>
                  <td>{refund.reason}</td>
                  <td className="amount">${parseFloat(refund.refundAmount).toFixed(2)}</td>
                  <td>
                    <span 
                      className="status-badge" 
                      style={{ backgroundColor: getStatusColor(refund.status) }}
                    >
                      {getStatusLabel(refund.status)}
                    </span>
                  </td>
                  <td>{new Date(refund.createdAt).toLocaleDateString()}</td>
                  <td className="actions">
                    <button
                      className="btn-icon"
                      onClick={() => {
                        setSelectedRefund(refund);
                        setShowDetails(true);
                      }}
                      title="Ver detalles"
                    >
                      <Eye size={16} />
                    </button>
                    {refund.status === 'pending' && (
                      <>
                        <button
                          className="btn-icon approve"
                          onClick={() => handleApprove(refund.id)}
                          title="Aprobar"
                        >
                          <CheckCircle size={16} />
                        </button>
                        <button
                          className="btn-icon reject"
                          onClick={() => handleReject(refund.id)}
                          title="Rechazar"
                        >
                          <XCircle size={16} />
                        </button>
                      </>
                    )}
                    {refund.status === 'approved' && (
                      <button
                        className="btn-icon complete"
                        onClick={() => handleComplete(refund.id)}
                        title="Completar"
                      >
                        <CheckCircle size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="empty-state">
                  No hay devoluciones registradas
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Nueva Devolución */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Nueva Devolución</h2>
              <button className="btn-close" onClick={() => setShowModal(false)}>
                <XCircle size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="form">
              <div className="form-group">
                <label>ID de Venta</label>
                <input
                  type="number"
                  value={selectedSaleId || ''}
                  onChange={(e) => setSelectedSaleId(parseInt(e.target.value))}
                  placeholder="Ingresa el ID de la venta"
                  required
                />
              </div>
              <div className="form-group">
                <label>Razón</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value as any)}
                >
                  <option value="defective">Producto defectuoso</option>
                  <option value="wrong_item">Producto incorrecto</option>
                  <option value="customer_request">Solicitud del cliente</option>
                  <option value="other">Otro</option>
                </select>
              </div>
              <div className="form-group">
                <label>Detalles de la razón</label>
                <input
                  type="text"
                  value={reasonDetails}
                  onChange={(e) => setReasonDetails(e.target.value)}
                  placeholder="Detalles adicionales"
                />
              </div>
              <div className="form-group">
                <label>Monto a reembolsar</label>
                <input
                  type="number"
                  step="0.01"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>
              <div className="form-group">
                <label>Método de reembolso</label>
                <select
                  value={refundMethod}
                  onChange={(e) => setRefundMethod(e.target.value as any)}
                >
                  <option value="cash">Efectivo</option>
                  <option value="card">Tarjeta</option>
                  <option value="store_credit">Crédito en tienda</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Procesando...' : 'Crear Devolución'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Detalles */}
      {showDetails && selectedRefund && (
        <div className="modal-overlay" onClick={() => setShowDetails(false)}>
          <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalles de Devolución #{selectedRefund.id}</h2>
              <button className="btn-close" onClick={() => setShowDetails(false)}>
                <XCircle size={20} />
              </button>
            </div>
            <div className="refund-details">
              <div className="detail-section">
                <h3>Información General</h3>
                <p><strong>Estado:</strong> <span className="status-badge" style={{ backgroundColor: getStatusColor(selectedRefund.status) }}>{getStatusLabel(selectedRefund.status)}</span></p>
                <p><strong>Razón:</strong> {selectedRefund.reason}</p>
                <p><strong>Detalles:</strong> {selectedRefund.reasonDetails || 'N/A'}</p>
                <p><strong>Monto:</strong> ${parseFloat(selectedRefund.refundAmount).toFixed(2)}</p>
                <p><strong>Método:</strong> {selectedRefund.refundMethod || 'N/A'}</p>
              </div>
              <div className="detail-section">
                <h3>Información de Venta</h3>
                <p><strong>ID Venta:</strong> #{selectedRefund.sale_id}</p>
                <p><strong>Cliente:</strong> {selectedRefund.sale?.customer?.name || 'N/A'}</p>
                <p><strong>Total Venta:</strong> ${selectedRefund.sale?.total ? parseFloat(selectedRefund.sale.total).toFixed(2) : 'N/A'}</p>
              </div>
              <div className="detail-section">
                <h3>Información de Usuario</h3>
                <p><strong>Creado por:</strong> {selectedRefund.user?.name || 'N/A'}</p>
                <p><strong>Aprobado por:</strong> {selectedRefund.approver?.name || 'N/A'}</p>
                <p><strong>Fecha creación:</strong> {new Date(selectedRefund.createdAt).toLocaleString()}</p>
                {selectedRefund.approvedAt && <p><strong>Fecha aprobación:</strong> {new Date(selectedRefund.approvedAt).toLocaleString()}</p>}
                {selectedRefund.completedAt && <p><strong>Fecha completado:</strong> {new Date(selectedRefund.completedAt).toLocaleString()}</p>}
              </div>
              {selectedRefund.notes && (
                <div className="detail-section">
                  <h3>Notas</h3>
                  <p>{selectedRefund.notes}</p>
                </div>
              )}
            </div>
            <div className="modal-actions">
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

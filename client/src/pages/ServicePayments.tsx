import { useState, useEffect, useMemo } from 'react';
import { Zap, Phone, Wifi, Smartphone, Tv, RefreshCw, CheckCircle, XCircle, Clock, DollarSign, Search, Filter } from 'lucide-react';
import api from '../api/axios';
import './ServicePayments.css';

interface ServicePayment {
  id: number;
  service_type: string;
  service_provider: string;
  account_number: string;
  amount: number;
  status: string;
  transaction_id: string | null;
  reference: string;
  commission: number;
  error_message: string | null;
  createdAt: string;
  user: {
    id: number;
    name: string;
    email: string;
  };
}

const serviceTypes = [
  { id: 'electricity', label: 'Electricidad', icon: Zap },
  { id: 'phone', label: 'Teléfono', icon: Phone },
  { id: 'internet', label: 'Internet', icon: Wifi },
  { id: 'mobile_recharge', label: 'Recarga Móvil', icon: Smartphone },
  { id: 'tv', label: 'TV de Pago', icon: Tv },
];

export default function ServicePayments() {
  const [payments, setPayments] = useState<ServicePayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedService, setSelectedService] = useState<string>('electricity');
  const [providers, setProviders] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    service_provider: '',
    account_number: '',
    amount: '',
  });
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    loadPayments();
    loadProviders('electricity');
  }, [filterStatus, filterType]);

  const loadPayments = async () => {
    try {
      const params: Record<string, string> = {};
      if (filterStatus) params.status = filterStatus;
      if (filterType) params.service_type = filterType;
      
      const { data } = await api.get('/service-payments', { params });
      setPayments(data);
    } catch (error) {
      console.error('Error cargando pagos:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadProviders = async (serviceType: string) => {
    try {
      const { data } = await api.get(`/service-payments/providers/${serviceType}`);
      setProviders(data.providers);
    } catch (error) {
      console.error('Error cargando proveedores:', error);
    }
  };

  const handleServiceChange = (serviceType: string) => {
    setSelectedService(serviceType);
    loadProviders(serviceType);
    setFormData({ ...formData, service_provider: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/service-payments', {
        service_type: selectedService,
        service_provider: formData.service_provider,
        account_number: formData.account_number,
        amount: parseFloat(formData.amount),
      });
      setShowModal(false);
      loadPayments();
      setFormData({ service_provider: '', account_number: '', amount: '' });
    } catch (error) {
      alert('Error al procesar el pago');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle size={20} className="status-completed" />;
      case 'failed': return <XCircle size={20} className="status-failed" />;
      case 'pending': return <Clock size={20} className="status-pending" />;
      case 'refunded': return <RefreshCw size={20} className="status-refunded" />;
      default: return <Clock size={20} />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed': return 'Completado';
      case 'failed': return 'Fallido';
      case 'pending': return 'Pendiente';
      case 'refunded': return 'Reembolsado';
      default: return status;
    }
  };

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div className="service-payments-container">
      <div className="service-payments-header">
        <h1>Pagos de Servicios</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <DollarSign size={20} />
          Nuevo Pago
        </button>
      </div>

      {/* Filters */}
      <div className="service-payments-filters">
        <div className="filter-group">
          <label>Tipo de Servicio:</label>
          <select value={filterType} onChange={e => setFilterType(e.target.value)}>
            <option value="">Todos</option>
            {serviceTypes.map(type => (
              <option key={type.id} value={type.id}>{type.label}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>Estado:</label>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">Todos</option>
            <option value="pending">Pendiente</option>
            <option value="completed">Completado</option>
            <option value="failed">Fallido</option>
            <option value="refunded">Reembolsado</option>
          </select>
        </div>
      </div>

      {/* Payments Grid */}
      <div className="service-payments-grid">
        {payments.map(payment => (
          <div key={payment.id} className={`payment-card status-${payment.status}`}>
            <div className="payment-header">
              {getStatusIcon(payment.status)}
              <span className="payment-status">{getStatusLabel(payment.status)}</span>
            </div>
            <div className="payment-body">
              <div className="payment-type">
                {serviceTypes.find(t => t.id === payment.service_type)?.label}
              </div>
              <div className="payment-provider">{payment.service_provider}</div>
              <div className="payment-account">Cuenta: {payment.account_number}</div>
              <div className="payment-amount">${Number(payment.amount).toFixed(2)}</div>
              <div className="payment-reference">Ref: {payment.reference}</div>
              {payment.transaction_id && (
                <div className="payment-transaction">TXN: {payment.transaction_id}</div>
              )}
              {payment.error_message && (
                <div className="payment-error">{payment.error_message}</div>
              )}
            </div>
            <div className="payment-footer">
              <div className="payment-date">
                {new Date(payment.createdAt).toLocaleDateString('es-MX')}
              </div>
              <div className="payment-user">{payment.user.name}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Nuevo Pago de Servicio</h2>
              <button onClick={() => setShowModal(false)}><XCircle size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label>Tipo de Servicio</label>
                <div className="service-types-grid">
                  {serviceTypes.map(type => (
                    <button
                      key={type.id}
                      type="button"
                      className={`service-type-btn ${selectedService === type.id ? 'active' : ''}`}
                      onClick={() => handleServiceChange(type.id)}
                    >
                      <type.icon size={24} />
                      <span>{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Proveedor</label>
                <select
                  value={formData.service_provider}
                  onChange={e => setFormData({ ...formData, service_provider: e.target.value })}
                  required
                >
                  <option value="">Selecciona un proveedor</option>
                  {providers.map(provider => (
                    <option key={provider} value={provider}>{provider}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Número de Cuenta / Teléfono</label>
                <input
                  type="text"
                  value={formData.account_number}
                  onChange={e => setFormData({ ...formData, account_number: e.target.value })}
                  required
                  placeholder="Ej: 1234567890"
                />
              </div>
              <div className="form-group">
                <label>Monto</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.amount}
                  onChange={e => setFormData({ ...formData, amount: e.target.value })}
                  required
                  placeholder="0.00"
                />
              </div>
            </form>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                Cancelar
              </button>
              <button type="submit" className="btn-primary" onClick={handleSubmit}>
                Procesar Pago
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

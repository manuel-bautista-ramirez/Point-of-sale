import { useState, useEffect } from 'react';
import { CreditCard, QrCode, DollarSign, Smartphone, Save, Trash2 } from 'lucide-react';
import api from '../api/axios';
import './PaymentMethods.css';

interface PaymentMethod {
  id: number;
  name: string;
  type: 'cash' | 'card' | 'mercado_pago_qr' | 'mercado_pago_link';
  enabled: boolean;
  config?: any;
}

export default function PaymentMethods() {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMercadoPagoConfig, setShowMercadoPagoConfig] = useState(false);
  const [mercadoPagoToken, setMercadoPagoToken] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = async () => {
    try {
      const { data } = await api.get('/payment-methods');
      setMethods(data);
    } catch (error) {
      console.error('Error cargando métodos de pago:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMethod = async (id: number, enabled: boolean) => {
    try {
      await api.put(`/payment-methods/${id}`, { enabled });
      setMethods(methods.map(m => m.id === id ? { ...m, enabled } : m));
    } catch (error) {
      console.error('Error actualizando método:', error);
    }
  };

  const handleSaveMercadoPagoConfig = async () => {
    setSaving(true);
    try {
      await api.post('/payment-methods/mercado-pago/config', { accessToken: mercadoPagoToken });
      alert('Configuración guardada');
      setShowMercadoPagoConfig(false);
      loadPaymentMethods();
    } catch (error) {
      alert('Error guardando configuración');
    } finally {
      setSaving(false);
    }
  };

  const getMethodIcon = (type: string) => {
    switch (type) {
      case 'cash': return <DollarSign size={24} />;
      case 'card': return <CreditCard size={24} />;
      case 'mercado_pago_qr': return <QrCode size={24} />;
      case 'mercado_pago_link': return <Smartphone size={24} />;
      default: return <CreditCard size={24} />;
    }
  };

  const getMethodLabel = (type: string) => {
    switch (type) {
      case 'cash': return 'Efectivo';
      case 'card': return 'Tarjeta (Terminal)';
      case 'mercado_pago_qr': return 'Mercado Pago QR';
      case 'mercado_pago_link': return 'Mercado Pago Link';
      default: return type;
    }
  };

  if (loading) {
    return <div className="loading">Cargando...</div>;
  }

  return (
    <div className="payment-methods-container">
      <div className="payment-methods-header">
        <h1>Métodos de Pago</h1>
        <button
          className="btn-primary"
          onClick={() => setShowMercadoPagoConfig(true)}
        >
          <CreditCard size={20} />
          Configurar Mercado Pago
        </button>
      </div>

      {showMercadoPagoConfig && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Configurar Mercado Pago</h2>
              <button onClick={() => setShowMercadoPagoConfig(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Access Token de Mercado Pago</label>
                <input
                  type="password"
                  value={mercadoPagoToken}
                  onChange={(e) => setMercadoPagoToken(e.target.value)}
                  placeholder="Ingresa tu access token"
                />
                <small>
                  Obtén tu token en{' '}
                  <a href="https://www.mercadopago.com.mx/developers" target="_blank" rel="noopener noreferrer">
                    Mercado Pago Developers
                  </a>
                </small>
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn-secondary"
                onClick={() => setShowMercadoPagoConfig(false)}
              >
                Cancelar
              </button>
              <button
                className="btn-primary"
                onClick={handleSaveMercadoPagoConfig}
                disabled={saving}
              >
                <Save size={18} />
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="payment-methods-list">
        {methods.map((method) => (
          <div key={method.id} className={`payment-method-card ${method.enabled ? 'enabled' : 'disabled'}`}>
            <div className="method-icon">
              {getMethodIcon(method.type)}
            </div>
            <div className="method-info">
              <h3>{method.name}</h3>
              <p>{getMethodLabel(method.type)}</p>
            </div>
            <div className="method-toggle">
              <label className="switch">
                <input
                  type="checkbox"
                  checked={method.enabled}
                  onChange={(e) => handleToggleMethod(method.id, e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>
        ))}
      </div>

      <div className="payment-methods-info">
        <h3>Información</h3>
        <ul>
          <li><strong>Efectivo:</strong> Pagos en efectivo manual</li>
          <li><strong>Tarjeta:</strong> Requiere terminal física (para implementar)</li>
          <li><strong>Mercado Pago QR:</strong> Genera QR para que el cliente escanee</li>
          <li><strong>Mercado Pago Link:</strong> Genera link de pago</li>
        </ul>
      </div>
    </div>
  );
}

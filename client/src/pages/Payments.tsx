import { useState } from 'react';
import { CreditCard, CheckCircle, XCircle, Clock, ArrowRight, QrCode } from 'lucide-react';
import api from '../api/axios';
import './Payments.css';

export default function Payments() {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'success' | 'failure' | 'pending'>('idle');
  const [qrData, setQrData] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'link' | 'qr'>('link');

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setPaymentUrl(null);
    setPaymentStatus('idle');
    setQrData(null);

    try {
      if (paymentMethod === 'qr') {
        const { data } = await api.post('/payments/create-qr', {
          amount: parseFloat(amount),
          description: description || 'Pago en POS',
          saleId: Date.now(),
        });
        setQrData(data.qr_data);
      } else {
        const { data } = await api.post('/payments/create', {
          items: [
            {
              title: description || 'Pago en POS',
              unit_price: parseFloat(amount),
              quantity: 1,
            },
          ],
          saleId: Date.now(),
        });

        if (data.init_point) {
          setPaymentUrl(data.init_point);
          window.open(data.init_point, '_blank');
        }
      }
    } catch (error: any) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentStatus = (status: 'success' | 'failure' | 'pending') => {
    setPaymentStatus(status);
    setPaymentUrl(null);
  };

  return (
    <div className="payments-container">
      <div className="payments-header">
        <div className="header-title">
          <CreditCard className="icon" />
          <h1>Pagos con Mercado Pago</h1>
        </div>
      </div>

      <div className="payments-content">
        <div className="payment-form-card">
          <div className="card-header">
            <h2>Crear Pago</h2>
          </div>
          <form onSubmit={handleCreatePayment} className="form">
            <div className="form-group">
              <label>Método de Pago</label>
              <div className="payment-method-selector">
                <button
                  type="button"
                  className={`method-btn ${paymentMethod === 'link' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('link')}
                >
                  <CreditCard size={20} />
                  Link de Pago
                </button>
                <button
                  type="button"
                  className={`method-btn ${paymentMethod === 'qr' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('qr')}
                >
                  <QrCode size={20} />
                  Código QR
                </button>
              </div>
            </div>
            <div className="form-group">
              <label>Monto a Pagar *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                required
              />
            </div>
            <div className="form-group">
              <label>Descripción</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descripción del pago"
              />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Procesando...' : paymentMethod === 'qr' ? 'Generar QR' : 'Crear Pago'}
              <ArrowRight size={18} />
            </button>
          </form>
        </div>

        {qrData && (
          <div className="qr-card">
            <div className="card-header">
              <h2>Escanea el QR para Pagar</h2>
            </div>
            <div className="qr-content">
              <div className="qr-code">
                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrData)}`} alt="QR de Pago" />
              </div>
              <p>Escanea este código QR con la app de Mercado Pago</p>
              <div className="status-buttons">
                <button
                  className="btn-success"
                  onClick={() => {
                    setQrData(null);
                    setPaymentStatus('success');
                  }}
                >
                  <CheckCircle size={20} />
                  Pago Completado
                </button>
                <button
                  className="btn-failure"
                  onClick={() => {
                    setQrData(null);
                    setPaymentStatus('failure');
                  }}
                >
                  <XCircle size={20} />
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {paymentUrl && (
          <div className="payment-status-card">
            <div className="card-header">
              <h2>Pago en Proceso</h2>
            </div>
            <div className="payment-status-content">
              <p>Se ha abierto una nueva pestaña con el checkout de Mercado Pago.</p>
              <p>Completa el pago y selecciona el estado:</p>
              <div className="status-buttons">
                <button
                  className="btn-success"
                  onClick={() => handlePaymentStatus('success')}
                >
                  <CheckCircle size={20} />
                  Pago Exitoso
                </button>
                <button
                  className="btn-failure"
                  onClick={() => handlePaymentStatus('failure')}
                >
                  <XCircle size={20} />
                  Pago Fallido
                </button>
                <button
                  className="btn-pending"
                  onClick={() => handlePaymentStatus('pending')}
                >
                  <Clock size={20} />
                  Pago Pendiente
                </button>
              </div>
            </div>
          </div>
        )}

        {paymentStatus !== 'idle' && (
          <div className={`payment-result-card ${paymentStatus}`}>
            <div className="result-icon">
              {paymentStatus === 'success' && <CheckCircle size={64} />}
              {paymentStatus === 'failure' && <XCircle size={64} />}
              {paymentStatus === 'pending' && <Clock size={64} />}
            </div>
            <h2>
              {paymentStatus === 'success' && '¡Pago Exitoso!'}
              {paymentStatus === 'failure' && 'Pago Fallido'}
              {paymentStatus === 'pending' && 'Pago Pendiente'}
            </h2>
            <p>
              {paymentStatus === 'success' && 'El pago ha sido procesado correctamente.'}
              {paymentStatus === 'failure' && 'El pago no pudo ser procesado. Intente nuevamente.'}
              {paymentStatus === 'pending' && 'El pago está siendo procesado por Mercado Pago.'}
            </p>
            <button
              className="btn-secondary"
              onClick={() => setPaymentStatus('idle')}
            >
              Nuevo Pago
            </button>
          </div>
        )}

        <div className="info-card">
          <div className="card-header">
            <h2>Información</h2>
          </div>
          <div className="info-content">
            <h3>Métodos de Pago</h3>
            <ul>
              <li><strong>Link de Pago:</strong> Abre checkout en nueva pestaña</li>
              <li><strong>Código QR:</strong> Cliente escanea con su celular</li>
            </ul>
            <h3>Métodos Aceptados</h3>
            <ul>
              <li>Tarjetas de crédito y débito</li>
              <li>Efectivo en puntos de pago</li>
              <li>Transferencia bancaria</li>
              <li>Dinero en cuenta Mercado Pago</li>
            </ul>
            <h3>Seguridad</h3>
            <p>Todos los pagos son procesados de forma segura por Mercado Pago.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Mail, Send, Settings, CheckCircle, XCircle, Loader } from 'lucide-react';
import api from '../api/axios';
import './EmailReports.css';

export default function EmailReports() {
  const [config, setConfig] = useState({
    host: '',
    port: 587,
    secure: false,
    user: '',
    pass: '',
    from: '',
  });
  const [testEmail, setTestEmail] = useState('');
  const [sendEmail, setSendEmail] = useState('');
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');

  const showMessage = (msg: string, type: 'success' | 'error') => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(''), 5000);
  };

  const handleConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/email-reports/config', config);
      if (data.success) {
        showMessage('Configuración de email exitosa', 'success');
      } else {
        showMessage('No se pudo conectar al servidor de email', 'error');
      }
    } catch (err: any) {
      showMessage(err.response?.data?.error || 'Error al configurar email', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testEmail) return;
    setLoading(true);
    try {
      await api.post('/email-reports/test', { to: testEmail });
      showMessage('Email de prueba enviado exitosamente', 'success');
    } catch (err: any) {
      showMessage(err.response?.data?.error || 'Error al enviar email de prueba', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSendReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sendEmail) return;
    setLoading(true);
    try {
      await api.post('/email-reports/send', { 
        to: sendEmail, 
        type: reportType 
      });
      showMessage('Reporte enviado exitosamente', 'success');
    } catch (err: any) {
      showMessage(err.response?.data?.error || 'Error al enviar reporte', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="email-reports-container">
      <div className="email-reports-header">
        <div className="header-title">
          <Mail className="icon" />
          <h1>Informes Automáticos por Email</h1>
        </div>
      </div>

      {message && (
        <div className={`alert ${messageType}`}>
          {messageType === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
          {message}
        </div>
      )}

      <div className="email-reports-grid">
        {/* Configuración de Email */}
        <div className="card">
          <div className="card-header">
            <Settings className="icon" />
            <h2>Configuración SMTP</h2>
          </div>
          <form onSubmit={handleConfig} className="form">
            <div className="form-group">
              <label>Servidor SMTP (Host)</label>
              <input
                type="text"
                value={config.host}
                onChange={(e) => setConfig({ ...config, host: e.target.value })}
                placeholder="smtp.gmail.com"
                required
              />
            </div>
            <div className="form-group">
              <label>Puerto</label>
              <input
                type="number"
                value={config.port}
                onChange={(e) => setConfig({ ...config, port: parseInt(e.target.value) })}
                placeholder="587"
                required
              />
            </div>
            <div className="form-group checkbox">
              <label>
                <input
                  type="checkbox"
                  checked={config.secure}
                  onChange={(e) => setConfig({ ...config, secure: e.target.checked })}
                />
                Usar SSL/TLS
              </label>
            </div>
            <div className="form-group">
              <label>Usuario</label>
              <input
                type="text"
                value={config.user}
                onChange={(e) => setConfig({ ...config, user: e.target.value })}
                placeholder="tu@email.com"
                required
              />
            </div>
            <div className="form-group">
              <label>Contraseña</label>
              <input
                type="password"
                value={config.pass}
                onChange={(e) => setConfig({ ...config, pass: e.target.value })}
                placeholder="••••••••"
                required
              />
            </div>
            <div className="form-group">
              <label>Email Remitente (From)</label>
              <input
                type="email"
                value={config.from}
                onChange={(e) => setConfig({ ...config, from: e.target.value })}
                placeholder="noreply@tudominio.com"
                required
              />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <Loader className="spinner-inline" /> : 'Guardar Configuración'}
            </button>
          </form>
        </div>

        {/* Probar Email */}
        <div className="card">
          <div className="card-header">
            <Mail className="icon" />
            <h2>Probar Email</h2>
          </div>
          <form onSubmit={handleTest} className="form">
            <div className="form-group">
              <label>Email Destino</label>
              <input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="destino@email.com"
                required
              />
            </div>
            <button type="submit" className="btn-secondary" disabled={loading}>
              {loading ? <Loader className="spinner-inline" /> : 'Enviar Email de Prueba'}
            </button>
          </form>

          <div className="card-divider" />

          <div className="card-header">
            <Send className="icon" />
            <h2>Enviar Reporte</h2>
          </div>
          <form onSubmit={handleSendReport} className="form">
            <div className="form-group">
              <label>Email Destino</label>
              <input
                type="email"
                value={sendEmail}
                onChange={(e) => setSendEmail(e.target.value)}
                placeholder="destino@email.com"
                required
              />
            </div>
            <div className="form-group">
              <label>Tipo de Reporte</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value as any)}
              >
                <option value="daily">Diario</option>
                <option value="weekly">Semanal</option>
                <option value="monthly">Mensual</option>
              </select>
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <Loader className="spinner-inline" /> : 'Enviar Reporte'}
            </button>
          </form>
        </div>
      </div>

      <div className="info-box">
        <h3>ℹ️ Información</h3>
        <ul>
          <li>Para Gmail usa: smtp.gmail.com, puerto 587, sin SSL</li>
          <li>Para Outlook usa: smtp-mail.outlook.com, puerto 587, sin SSL</li>
          <li>Asegúrate de usar una contraseña de aplicación si usas 2FA</li>
          <li>Los reportes incluyen ventas, ingresos y productos más vendidos</li>
        </ul>
      </div>
    </div>
  );
}

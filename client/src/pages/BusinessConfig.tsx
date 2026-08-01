import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Settings, Save, Upload, X } from 'lucide-react';
import './BusinessConfig.css';

interface BusinessConfig {
  id?: number;
  name: string;
  address: string;
  phone: string;
  rfc: string;
  logo: string;
  ticketWidth: number;
  ticketFooter: string;
}

export default function BusinessConfig() {
  const { isAdmin } = useAuth();
  const [config, setConfig] = useState<BusinessConfig>({
    name: 'Mi Negocio',
    address: '',
    phone: '',
    rfc: '',
    logo: '',
    ticketWidth: 58,
    ticketFooter: '¡Gracias por su compra!',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const { data } = await api.get('/business-config');
      setConfig(data);
    } catch (err) {
      console.error('Error cargando configuración:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (config.id) {
        await api.put(`/business-config/${config.id}`, config);
      } else {
        await api.post('/business-config', config);
      }
      alert('Configuración guardada exitosamente');
      loadConfig();
    } catch (err: any) {
      alert(err.response?.data?.error ?? 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setConfig({ ...config, logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isAdmin) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Acceso denegado</div>;
  }

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Cargando...</div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1><Settings size={24} /> Configuración del Negocio</h1>
      </div>

      <div className="config-card">
        <div className="config-section">
          <h3>Información del Negocio</h3>
          <div className="input-group">
            <label className="input-label">Nombre del negocio *</label>
            <input
              className="input"
              value={config.name}
              onChange={e => setConfig({ ...config, name: e.target.value })}
              placeholder="Mi Tienda"
            />
          </div>
          <div className="input-group">
            <label className="input-label">Dirección</label>
            <textarea
              className="input"
              value={config.address}
              onChange={e => setConfig({ ...config, address: e.target.value })}
              placeholder="Calle, número, colonia, ciudad"
              rows={3}
            />
          </div>
          <div className="grid-2">
            <div className="input-group">
              <label className="input-label">Teléfono</label>
              <input
                className="input"
                value={config.phone}
                onChange={e => setConfig({ ...config, phone: e.target.value })}
                placeholder="55-1234-5678"
              />
            </div>
            <div className="input-group">
              <label className="input-label">RFC</label>
              <input
                className="input"
                value={config.rfc}
                onChange={e => setConfig({ ...config, rfc: e.target.value.toUpperCase() })}
                placeholder="XAXX010101000"
                maxLength={13}
              />
            </div>
          </div>
        </div>

        <div className="config-section">
          <h3>Logotipo</h3>
          <div className="logo-upload">
            {config.logo ? (
              <div className="logo-preview">
                <img src={config.logo} alt="Logotipo" />
                <button className="btn btn-ghost btn-icon" onClick={() => setConfig({ ...config, logo: '' })}>
                  <X size={16} />
                </button>
              </div>
            ) : (
              <label className="logo-upload-btn">
                <Upload size={32} />
                <span>Subir logotipo</span>
                <input type="file" accept="image/*" onChange={handleLogoUpload} hidden />
              </label>
            )}
          </div>
        </div>

        <div className="config-section">
          <h3>Configuración de Tickets</h3>
          <div className="grid-2">
            <div className="input-group">
              <label className="input-label">Ancho del papel (mm)</label>
              <select
                className="input"
                value={config.ticketWidth}
                onChange={e => setConfig({ ...config, ticketWidth: parseInt(e.target.value) })}
              >
                <option value={58}>58mm (Térmico estándar)</option>
                <option value={80}>80mm (Térmico grande)</option>
              </select>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Pie de página del ticket</label>
            <textarea
              className="input"
              value={config.ticketFooter}
              onChange={e => setConfig({ ...config, ticketFooter: e.target.value })}
              placeholder="¡Gracias por su compra!"
              rows={2}
            />
          </div>
        </div>

        <div className="config-actions">
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? <span className="spinner" /> : <><Save size={16} /> Guardar configuración</>}
          </button>
        </div>
      </div>
    </div>
  );
}

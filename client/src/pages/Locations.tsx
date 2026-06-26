import { useState, useEffect } from 'react';
import { MapPin, Plus, Edit, Trash2, Save, X, Phone, Mail, Building2, User } from 'lucide-react';
import api from '../api/axios';
import './Locations.css';

interface Location {
  id: number;
  name: string;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  phone: string | null;
  email: string | null;
  manager: string | null;
  is_active: boolean;
}

export default function Locations() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    phone: '',
    email: '',
    manager: '',
    is_active: true,
  });

  useEffect(() => {
    loadLocations();
  }, []);

  const loadLocations = async () => {
    try {
      const { data } = await api.get('/locations');
      setLocations(data);
    } catch (error) {
      console.error('Error cargando ubicaciones:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingLocation(null);
    setFormData({
      name: '',
      address: '',
      city: '',
      state: '',
      zip_code: '',
      phone: '',
      email: '',
      manager: '',
      is_active: true,
    });
    setShowModal(true);
  };

  const handleEdit = (location: Location) => {
    setEditingLocation(location);
    setFormData({
      name: location.name,
      address: location.address || '',
      city: location.city || '',
      state: location.state || '',
      zip_code: location.zip_code || '',
      phone: location.phone || '',
      email: location.email || '',
      manager: location.manager || '',
      is_active: location.is_active,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar esta ubicación?')) return;
    try {
      await api.delete(`/locations/${id}`);
      loadLocations();
    } catch (error) {
      alert('Error al eliminar ubicación');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingLocation) {
        await api.put(`/locations/${editingLocation.id}`, formData);
      } else {
        await api.post('/locations', formData);
      }
      setShowModal(false);
      loadLocations();
    } catch (error) {
      alert('Error al guardar ubicación');
    }
  };

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div className="locations-container">
      <div className="locations-header">
        <h1>Ubicaciones</h1>
        <button className="btn-primary" onClick={handleCreate}>
          <Plus size={20} />
          Nueva Ubicación
        </button>
      </div>

      <div className="locations-grid">
        {locations.map((location) => (
          <div key={location.id} className={`location-card ${!location.is_active ? 'inactive' : ''}`}>
            <div className="location-header">
              <div className="location-icon">
                <MapPin size={32} />
              </div>
              <div className="location-info">
                <h3>{location.name}</h3>
                {!location.is_active && <span className="status-badge inactive">Inactiva</span>}
              </div>
            </div>
            <div className="location-details">
              {location.address && <p><Building2 size={16} /> {location.address}</p>}
              {location.city && <p>{location.city}, {location.state} {location.zip_code}</p>}
              {location.phone && <p><Phone size={16} /> {location.phone}</p>}
              {location.email && <p><Mail size={16} /> {location.email}</p>}
              {location.manager && <p><User size={16} /> {location.manager}</p>}
            </div>
            <div className="location-actions">
              <button className="btn-edit" onClick={() => handleEdit(location)}>
                <Edit size={18} />
              </button>
              <button className="btn-delete" onClick={() => handleDelete(location.id)}>
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingLocation ? 'Editar Ubicación' : 'Nueva Ubicación'}</h2>
              <button onClick={() => setShowModal(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label>Nombre *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Dirección</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Ciudad</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={e => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Estado</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={e => setFormData({ ...formData, state: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Código Postal</label>
                <input
                  type="text"
                  value={formData.zip_code}
                  onChange={e => setFormData({ ...formData, zip_code: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Teléfono</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Encargado</label>
                <input
                  type="text"
                  value={formData.manager}
                  onChange={e => setFormData({ ...formData, manager: e.target.value })}
                />
              </div>
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                  />
                  Activa
                </label>
              </div>
            </form>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                Cancelar
              </button>
              <button type="submit" className="btn-primary" onClick={handleSubmit}>
                <Save size={18} />
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

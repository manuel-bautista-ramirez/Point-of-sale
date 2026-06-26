import { useState, useEffect } from 'react';
import { RefreshCw, Plus, Edit, Trash2, Phone, Mail, MapPin, Star, DollarSign } from 'lucide-react';
import api from '../api/axios';
import './Suppliers.css';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    taxId: '',
    paymentTerms: '',
    creditLimit: '',
    notes: '',
    status: 'active' as 'active' | 'inactive' | 'blocked',
    rating: 5,
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    try {
      const { data } = await api.get('/suppliers');
      setSuppliers(data);
    } catch (error) {
      console.error('Error loading suppliers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingSupplier(null);
    setFormData({
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      taxId: '',
      paymentTerms: '',
      creditLimit: '',
      notes: '',
      status: 'active',
      rating: 5,
    });
    setShowModal(true);
  };

  const handleEdit = (supplier: any) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name,
      contactPerson: supplier.contactPerson || '',
      phone: supplier.phone || '',
      email: supplier.email || '',
      address: supplier.address || '',
      city: supplier.city || '',
      state: supplier.state || '',
      zipCode: supplier.zipCode || '',
      taxId: supplier.taxId || '',
      paymentTerms: supplier.paymentTerms ? String(supplier.paymentTerms) : '',
      creditLimit: supplier.creditLimit ? String(supplier.creditLimit) : '',
      notes: supplier.notes || '',
      status: supplier.status,
      rating: supplier.rating || 5,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingSupplier) {
        await api.put(`/suppliers/${editingSupplier.id}`, {
          ...formData,
          paymentTerms: formData.paymentTerms ? parseInt(formData.paymentTerms) : null,
          creditLimit: formData.creditLimit ? parseFloat(formData.creditLimit) : 0,
        });
      } else {
        await api.post('/suppliers', {
          ...formData,
          paymentTerms: formData.paymentTerms ? parseInt(formData.paymentTerms) : null,
          creditLimit: formData.creditLimit ? parseFloat(formData.creditLimit) : 0,
        });
      }
      setShowModal(false);
      loadSuppliers();
    } catch (error: any) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este proveedor?')) return;
    try {
      await api.delete(`/suppliers/${id}`);
      loadSuppliers();
    } catch (error: any) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleUpdateBalance = async (supplier: any) => {
    const amount = prompt('Monto a agregar/quitar (positivo para agregar, negativo para restar):');
    if (!amount) return;
    try {
      await api.put(`/suppliers/${supplier.id}/balance`, { amount: parseFloat(amount) });
      loadSuppliers();
    } catch (error: any) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'inactive': return '#f59e0b';
      case 'blocked': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'Activo';
      case 'inactive': return 'Inactivo';
      case 'blocked': return 'Bloqueado';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="suppliers-container">
        <div className="loading-spinner">
          <RefreshCw className="spinner-icon" />
          <p>Cargando proveedores...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="suppliers-container">
      <div className="suppliers-header">
        <div className="header-title">
          <DollarSign className="icon" />
          <h1>Control de Proveedores</h1>
        </div>
        <button className="btn-primary" onClick={handleCreate}>
          <Plus size={18} /> Nuevo Proveedor
        </button>
      </div>

      <div className="suppliers-grid">
        {suppliers.length > 0 ? (
          suppliers.map((supplier) => (
            <div key={supplier.id} className="supplier-card">
              <div className="card-header">
                <div className="supplier-name">{supplier.name}</div>
                <span 
                  className="status-badge" 
                  style={{ backgroundColor: getStatusColor(supplier.status) }}
                >
                  {getStatusLabel(supplier.status)}
                </span>
              </div>
              <div className="card-body">
                {supplier.contactPerson && (
                  <div className="card-row">
                    <span className="label">Contacto:</span>
                    <span>{supplier.contactPerson}</span>
                  </div>
                )}
                {supplier.phone && (
                  <div className="card-row">
                    <Phone size={16} className="icon" />
                    <span>{supplier.phone}</span>
                  </div>
                )}
                {supplier.email && (
                  <div className="card-row">
                    <Mail size={16} className="icon" />
                    <span>{supplier.email}</span>
                  </div>
                )}
                {(supplier.address || supplier.city) && (
                  <div className="card-row">
                    <MapPin size={16} className="icon" />
                    <span>{[supplier.address, supplier.city, supplier.state].filter(Boolean).join(', ')}</span>
                  </div>
                )}
                <div className="card-row">
                  <span className="label">Balance:</span>
                  <span className="balance">${parseFloat(supplier.currentBalance).toFixed(2)}</span>
                </div>
                <div className="card-row">
                  <span className="label">Límite Crédito:</span>
                  <span>${parseFloat(supplier.creditLimit).toFixed(2)}</span>
                </div>
                <div className="card-row">
                  <Star size={16} className="icon" />
                  <span>{supplier.rating}/5</span>
                </div>
              </div>
              <div className="card-actions">
                <button className="btn-icon" onClick={() => handleUpdateBalance(supplier)} title="Actualizar balance">
                  <DollarSign size={16} />
                </button>
                <button className="btn-icon" onClick={() => handleEdit(supplier)} title="Editar">
                  <Edit size={16} />
                </button>
                <button className="btn-icon delete" onClick={() => handleDelete(supplier.id)} title="Eliminar">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            No hay proveedores registrados
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingSupplier ? 'Editar Proveedor' : 'Nuevo Proveedor'}</h2>
              <button className="btn-close" onClick={() => setShowModal(false)}>
                <RefreshCw size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="form">
              <div className="form-group">
                <label>Nombre *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Persona de Contacto</label>
                <input
                  type="text"
                  value={formData.contactPerson}
                  onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Teléfono</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Dirección</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Ciudad</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Estado</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Código Postal</label>
                  <input
                    type="text"
                    value={formData.zipCode}
                    onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>RFC/Tax ID</label>
                  <input
                    type="text"
                    value={formData.taxId}
                    onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Plazo Pago (días)</label>
                  <input
                    type="number"
                    value={formData.paymentTerms}
                    onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Límite Crédito</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.creditLimit}
                    onChange={(e) => setFormData({ ...formData, creditLimit: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Estado</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  >
                    <option value="active">Activo</option>
                    <option value="inactive">Inactivo</option>
                    <option value="blocked">Bloqueado</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Calificación (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: parseInt(e.target.value) })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Notas</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

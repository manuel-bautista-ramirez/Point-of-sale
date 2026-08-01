import { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, User, Phone, DollarSign, CreditCard, History, AlertTriangle } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './Customers.css';

interface Customer {
  id: number;
  name: string;
  phone: string | null;
  creditLimit: number;
  debt: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

const fmt = (n: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n);

const emptyForm = { name: '', phone: '', creditLimit: '0' };

export default function Customers() {
  const { isAdmin } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [history, setHistory] = useState<{ sales: any[]; payments: any[] } | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/customers');
      setCustomers(data);
    } catch (err) {
      console.error('Error cargando clientes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.phone && c.phone.includes(search))
  );

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({ name: c.name, phone: c.phone || '', creditLimit: String(c.creditLimit) });
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { 
        name: form.name,
        phone: form.phone || null,
        creditLimit: parseFloat(form.creditLimit) || 0 
      };
      if (editing) await api.put(`/customers/${editing.id}`, payload);
      else          await api.post('/customers', payload);
      setShowModal(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.error ?? 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Desactivar este cliente?')) return;
    try {
      await api.delete(`/customers/${id}`);
      load();
    } catch (err: any) {
      alert(err.response?.data?.error ?? 'Error al desactivar');
    }
  };

  const loadHistory = async (customer: Customer) => {
    setSelectedCustomer(customer);
    setShowHistoryModal(true);
    try {
      const { data } = await api.get(`/customers/${customer.id}/history`);
      setHistory(data);
    } catch (err) {
      console.error('Error cargando historial:', err);
    }
  };

  const openPaymentModal = (customer: Customer) => {
    setSelectedCustomer(customer);
    setPaymentAmount('');
    setShowPaymentModal(true);
  };

  const handlePayment = async () => {
    const amount = parseFloat(paymentAmount);
    if (!amount || amount <= 0) {
      alert('Monto inválido');
      return;
    }
    if (!selectedCustomer) return;

    setSaving(true);
    try {
      await api.post(`/customers/${selectedCustomer.id}/payments`, { amount });
      setShowPaymentModal(false);
      load();
      if (showHistoryModal) {
        loadHistory(selectedCustomer);
      }
    } catch (err: any) {
      alert(err.response?.data?.error ?? 'Error al registrar abono');
    } finally {
      setSaving(false);
    }
  };

  const creditStatus = (c: Customer) => {
    const available = c.creditLimit - c.debt;
    const percentage = c.creditLimit > 0 ? (c.debt / c.creditLimit) * 100 : 0;
    
    if (c.debt === 0) return <span className="badge badge-success">Al día</span>;
    if (percentage >= 90) return <span className="badge badge-danger"><AlertTriangle size={10} /> Crítico</span>;
    if (percentage >= 70) return <span className="badge badge-warning"><AlertTriangle size={10} /> Alto</span>;
    return <span className="badge badge-info">Con deuda</span>;
  };

  return (
    <div className="page-area">
      <div className="flex-between mb-6">
        <div>
          <h1 className="page-title">Clientes</h1>
          <p className="page-subtitle">{customers.length} clientes registrados</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> Nuevo cliente
          </button>
        )}
      </div>

      {/* Search */}
      <div className="card mb-6">
        <div className="input-with-icon" style={{ maxWidth: 400 }}>
          <Search size={16} className="input-icon" />
          <input className="input" placeholder="Buscar por nombre o teléfono..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex-center" style={{ padding: 60 }}><span className="spinner" /></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Teléfono</th>
                <th>Límite crédito</th>
                <th>Deuda actual</th>
                <th>Disponible</th>
                <th>Estado</th>
                {isAdmin && <th>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => {
                const available = c.creditLimit - c.debt;
                return (
                  <tr key={c.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 36, height: 36, background: 'var(--accent)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <User size={16} color="#fff" />
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: '.875rem' }}>{c.name}</p>
                          <p style={{ fontSize: '.72rem', color: 'var(--text-muted)' }}>Desde {new Date(c.createdAt).toLocaleDateString('es-MX')}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      {c.phone ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Phone size={14} color="var(--text-muted)" />
                          {c.phone}
                        </div>
                      ) : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                    </td>
                    <td style={{ fontWeight: 600 }}>{fmt(c.creditLimit)}</td>
                    <td style={{ color: c.debt > 0 ? 'var(--warning)' : 'var(--success)', fontWeight: 600 }}>{fmt(c.debt)}</td>
                    <td style={{ color: available > 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>{fmt(available)}</td>
                    <td>{creditStatus(c)}</td>
                    {isAdmin && (
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-ghost btn-icon btn-sm" onClick={() => loadHistory(c)} title="Historial">
                            <History size={14} />
                          </button>
                          <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openPaymentModal(c)} title="Abonar">
                            <DollarSign size={14} />
                          </button>
                          <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(c)} title="Editar">
                            <Edit2 size={14} />
                          </button>
                          <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(c.id)} title="Eliminar">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No se encontraron clientes</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">{editing ? 'Editar' : 'Nuevo'} Cliente</h2>
            <div className="grid-2">
              <div className="input-group">
                <label className="input-label">Nombre *</label>
                <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nombre del cliente" />
              </div>
              <div className="input-group">
                <label className="input-label">Teléfono</label>
                <input className="input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Opcional" />
              </div>
              <div className="input-group">
                <label className="input-label">Límite de crédito</label>
                <input className="input" type="number" step="0.01" value={form.creditLimit} onChange={e => setForm({ ...form, creditLimit: e.target.value })} placeholder="0.00" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" style={{ flex: 2, justifyContent: 'center' }} onClick={handleSave} disabled={saving}>
                {saving ? <span className="spinner" /> : (editing ? 'Guardar cambios' : 'Crear cliente')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {showHistoryModal && selectedCustomer && (
        <div className="modal-overlay" onClick={() => setShowHistoryModal(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Historial de {selectedCustomer.name}</h2>
            <div className="customer-summary mb-6">
              <div className="stat-card">
                <p className="label">Deuda actual</p>
                <p className="value" style={{ color: 'var(--warning)' }}>{fmt(selectedCustomer.debt)}</p>
              </div>
              <div className="stat-card">
                <p className="label">Límite crédito</p>
                <p className="value">{fmt(selectedCustomer.creditLimit)}</p>
              </div>
              <div className="stat-card">
                <p className="label">Disponible</p>
                <p className="value" style={{ color: 'var(--success)' }}>{fmt(selectedCustomer.creditLimit - selectedCustomer.debt)}</p>
              </div>
            </div>
            
            {history ? (
              <>
                <h3 className="report-section-title mb-4">Ventas</h3>
                <div className="table-wrap mb-6">
                  <table>
                    <thead><tr><th>Fecha</th><th>Folio</th><th>Total</th></tr></thead>
                    <tbody>
                      {history.sales.map((s: any) => (
                        <tr key={s.id}>
                          <td>{new Date(s.createdAt).toLocaleString('es-MX')}</td>
                          <td>#{s.id}</td>
                          <td>{fmt(s.total)}</td>
                        </tr>
                      ))}
                      {history.sales.length === 0 && (
                        <tr><td colSpan={3} style={{ textAlign: 'center', padding: 20 }}>Sin ventas</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <h3 className="report-section-title mb-4">Abonos</h3>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Fecha</th><th>Monto</th></tr></thead>
                    <tbody>
                      {history.payments.map((p: any) => (
                        <tr key={p.id}>
                          <td>{new Date(p.createdAt).toLocaleString('es-MX')}</td>
                          <td style={{ color: 'var(--success)', fontWeight: 600 }}>{fmt(p.amount)}</td>
                        </tr>
                      ))}
                      {history.payments.length === 0 && (
                        <tr><td colSpan={2} style={{ textAlign: 'center', padding: 20 }}>Sin abonos</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="flex-center" style={{ padding: 40 }}><span className="spinner" /></div>
            )}
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedCustomer && (
        <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Registrar Abono</h2>
            <p className="page-subtitle mb-6">Cliente: {selectedCustomer.name}</p>
            
            <div className="customer-summary mb-6">
              <div className="stat-card">
                <p className="label">Deuda actual</p>
                <p className="value" style={{ color: 'var(--warning)' }}>{fmt(selectedCustomer.debt)}</p>
              </div>
              <div className="stat-card">
                <p className="label">Máximo a abonar</p>
                <p className="value">{fmt(selectedCustomer.debt)}</p>
              </div>
            </div>

            <div className="input-group mb-6">
              <label className="input-label">Monto del abono *</label>
              <input 
                className="input" 
                type="number" 
                step="0.01" 
                max={selectedCustomer.debt}
                value={paymentAmount} 
                onChange={e => setPaymentAmount(e.target.value)} 
                placeholder="0.00" 
              />
            </div>

            <div className="flex gap-3">
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowPaymentModal(false)}>Cancelar</button>
              <button className="btn btn-primary" style={{ flex: 2, justifyContent: 'center' }} onClick={handlePayment} disabled={saving}>
                {saving ? <span className="spinner" /> : <><CreditCard size={16} /> Registrar abono</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

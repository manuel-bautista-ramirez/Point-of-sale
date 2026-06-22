import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, UserCheck, UserX } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

interface User { id: number; name: string; email: string; role: string; active: boolean; }

const emptyUser = { name: '', email: '', password: '', role: 'cajero' };

export default function Admin() {
  const { isAdmin } = useAuth();
  const [users,     setUsers]     = useState<User[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing,   setEditing]   = useState<User | null>(null);
  const [form,      setForm]      = useState(emptyUser);
  const [saving,    setSaving]    = useState(false);

  if (!isAdmin) return (
    <div className="flex-center" style={{ height: '50vh' }}>
      <p style={{ color: 'var(--text-muted)' }}>Acceso solo para administradores</p>
    </div>
  );

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/users');
    setUsers(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(emptyUser); setShowModal(true); };
  const openEdit   = (u: User) => { setEditing(u); setForm({ name: u.name, email: u.email, password: '', role: u.role }); setShowModal(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editing) await api.put(`/users/${editing.id}`, form);
      else          await api.post('/users', form);
      setShowModal(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.error ?? 'Error al guardar');
    } finally { setSaving(false); }
  };

  const toggleActive = async (u: User) => {
    await api.put(`/users/${u.id}`, { ...u, active: !u.active });
    load();
  };

  return (
    <div className="page-area">
      <div className="flex-between mb-6">
        <div>
          <h1 className="page-title">Administración</h1>
          <p className="page-subtitle">Gestión de usuarios del sistema</p>
        </div>
        <button id="add-user-btn" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Nuevo usuario
        </button>
      </div>

      {loading ? (
        <div className="flex-center" style={{ padding: 60 }}><span className="spinner" /></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, background: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#fff' }}>
                        {u.name[0].toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === 'admin' ? 'badge-purple' : 'badge-info'}`}>
                      {u.role === 'admin' ? 'Administrador' : 'Cajero'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${u.active ? 'badge-success' : 'badge-danger'}`}>
                      {u.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(u)} title="Editar">
                        <Edit2 size={14} />
                      </button>
                      <button
                        className="btn btn-ghost btn-icon btn-sm"
                        style={{ color: u.active ? 'var(--danger)' : 'var(--success)' }}
                        onClick={() => toggleActive(u)} title={u.active ? 'Desactivar' : 'Activar'}
                      >
                        {u.active ? <UserX size={14} /> : <UserCheck size={14} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">{editing ? 'Editar' : 'Nuevo'} Usuario</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="input-group">
                <label className="input-label">Nombre completo</label>
                <input id="user-name" className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nombre" />
              </div>
              <div className="input-group">
                <label className="input-label">Email</label>
                <input id="user-email" className="input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@ejemplo.com" />
              </div>
              <div className="input-group">
                <label className="input-label">{editing ? 'Nueva contraseña (dejar vacío para no cambiar)' : 'Contraseña'}</label>
                <input id="user-password" className="input" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
              </div>
              <div className="input-group">
                <label className="input-label">Rol</label>
                <select id="user-role" className="input" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  <option value="cajero">Cajero</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancelar</button>
              <button id="save-user-btn" className="btn btn-primary" style={{ flex: 2, justifyContent: 'center' }} onClick={handleSave} disabled={saving}>
                {saving ? <span className="spinner" /> : (editing ? 'Guardar cambios' : 'Crear usuario')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

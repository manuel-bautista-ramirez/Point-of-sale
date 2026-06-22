import { useEffect, useState } from 'react';
import {
  Tag, Plus, Edit2, Trash2, Loader, Percent, Package, Layers, Ticket,
} from 'lucide-react';
import api from '../api/axios';
import './Promotions.css';

interface Category { id: number; name: string; color: string; }
interface Product  { id: number; name: string; price: number; category_id: number | null; }

interface Promotion {
  id:            number;
  name:          string;
  description:   string;
  type:          'product' | 'category' | 'volume' | 'promo_code';
  discountType:  'percent' | 'fixed';
  discountValue: number;
  product_id:    number | null;
  category_id:   number | null;
  minQuantity:   number | null;
  promoCode:     string | null;
  startDate:     string | null;
  endDate:       string | null;
  active:        boolean;
  maxUses:       number | null;
  usedCount:     number;
  product?:  { id: number; name: string };
  category?: { id: number; name: string; color: string };
}

const TYPE_LABELS: Record<Promotion['type'], string> = {
  product:    'Por producto',
  category:   'Por categoría',
  volume:     'Por volumen',
  promo_code: 'Código promocional',
};

const TYPE_ICONS: Record<Promotion['type'], typeof Tag> = {
  product:    Package,
  category:   Layers,
  volume:     Tag,
  promo_code: Ticket,
};

const emptyForm = {
  name: '', description: '', type: 'product' as Promotion['type'],
  discount_type: 'percent' as 'percent' | 'fixed', discount_value: '',
  product_id: '', category_id: '', min_quantity: '', promo_code: '',
  start_date: '', end_date: '', max_uses: '', active: true,
};

export default function Promotions() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [products,   setProducts]   = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [showModal,  setShowModal]  = useState(false);
  const [editing,    setEditing]    = useState<Promotion | null>(null);
  const [form,       setForm]       = useState(emptyForm);
  const [saving,     setSaving]     = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [p, prod, cat] = await Promise.all([
        api.get('/promotions'),
        api.get('/products'),
        api.get('/categories'),
      ]);
      setPromotions(p.data);
      setProducts(prod.data);
      setCategories(cat.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };

  const openEdit = (promo: Promotion) => {
    setEditing(promo);
    setForm({
      name: promo.name,
      description: promo.description ?? '',
      type: promo.type,
      discount_type: promo.discountType,
      discount_value: String(promo.discountValue),
      product_id: String(promo.product_id ?? ''),
      category_id: String(promo.category_id ?? ''),
      min_quantity: String(promo.minQuantity ?? ''),
      promo_code: promo.promoCode ?? '',
      start_date: promo.startDate ? promo.startDate.slice(0, 10) : '',
      end_date: promo.endDate ? promo.endDate.slice(0, 10) : '',
      max_uses: String(promo.maxUses ?? ''),
      active: promo.active,
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        type: form.type,
        discount_type: form.discount_type,
        discount_value: parseFloat(form.discount_value),
        product_id:  form.product_id  ? parseInt(form.product_id)  : undefined,
        category_id: form.category_id ? parseInt(form.category_id) : undefined,
        min_quantity: form.min_quantity ? parseInt(form.min_quantity) : undefined,
        promo_code:  form.promo_code || undefined,
        start_date:  form.start_date || undefined,
        end_date:    form.end_date   || undefined,
        max_uses:    form.max_uses   ? parseInt(form.max_uses) : undefined,
        active: form.active,
      };
      if (editing) await api.put(`/promotions/${editing.id}`, payload);
      else         await api.post('/promotions', payload);
      setShowModal(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.error ?? 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (id: number) => {
    if (!confirm('¿Desactivar esta promoción?')) return;
    await api.delete(`/promotions/${id}`);
    load();
  };

  const discountLabel = (p: Promotion) =>
    p.discountType === 'percent'
      ? `${p.discountValue}%`
      : `$${Number(p.discountValue).toFixed(2)}`;

  const targetLabel = (p: Promotion) => {
    if (p.type === 'product')  return p.product?.name ?? '—';
    if (p.type === 'category') return p.category?.name ?? '—';
    if (p.type === 'volume')   return `${p.product?.name ?? '—'} (mín. ${p.minQuantity})`;
    return p.promoCode ?? '—';
  };

  return (
    <div className="promotions-container">
      <div className="promotions-header">
        <div className="header-title">
          <Tag size={32} className="icon" />
          <div>
            <h1>Promociones y Descuentos</h1>
            <p className="header-sub">{promotions.filter(p => p.active).length} promociones activas</p>
          </div>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={18} /> Nueva promoción
        </button>
      </div>

      {loading ? (
        <div className="promotions-loading"><Loader size={32} className="spin" /></div>
      ) : (
        <div className="promotions-grid">
          {promotions.map(promo => {
            const Icon = TYPE_ICONS[promo.type];
            return (
              <div key={promo.id} className={`promo-card ${!promo.active ? 'inactive' : ''}`}>
                <div className="promo-card-header">
                  <div className="promo-type-badge">
                    <Icon size={14} />
                    {TYPE_LABELS[promo.type]}
                  </div>
                  <span className={`promo-status ${promo.active ? 'active' : 'inactive'}`}>
                    {promo.active ? 'Activa' : 'Inactiva'}
                  </span>
                </div>
                <h3 className="promo-name">{promo.name}</h3>
                {promo.description && <p className="promo-desc">{promo.description}</p>}
                <div className="promo-details">
                  <div className="promo-detail">
                    <Percent size={14} />
                    <span>{discountLabel(promo)} de descuento</span>
                  </div>
                  <div className="promo-detail">
                    <Tag size={14} />
                    <span>{targetLabel(promo)}</span>
                  </div>
                  {promo.maxUses && (
                    <div className="promo-detail">
                      <span>Usos: {promo.usedCount}/{promo.maxUses}</span>
                    </div>
                  )}
                </div>
                <div className="promo-actions">
                  <button className="btn-secondary" onClick={() => openEdit(promo)}>
                    <Edit2 size={14} /> Editar
                  </button>
                  {promo.active && (
                    <button className="btn-danger-sm" onClick={() => handleDeactivate(promo.id)}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {promotions.length === 0 && (
            <div className="promotions-empty">
              <Tag size={48} opacity={0.3} />
              <p>No hay promociones. Crea la primera.</p>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="promo-modal" onClick={e => e.stopPropagation()}>
            <h2>{editing ? 'Editar promoción' : 'Nueva promoción'}</h2>
            <form onSubmit={handleSave}>
              <div className="form-row">
                <div className="form-group">
                  <label>Nombre *</label>
                  <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Tipo *</label>
                  <select className="input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value as Promotion['type'] })}>
                    <option value="product">Por producto</option>
                    <option value="category">Por categoría</option>
                    <option value="volume">Por volumen</option>
                    <option value="promo_code">Código promocional</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Descripción</label>
                <input className="input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Tipo de descuento *</label>
                  <select className="input" value={form.discount_type} onChange={e => setForm({ ...form, discount_type: e.target.value as 'percent' | 'fixed' })}>
                    <option value="percent">Porcentaje (%)</option>
                    <option value="fixed">Monto fijo ($)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Valor *</label>
                  <input className="input" type="number" step="0.01" min="0" value={form.discount_value} onChange={e => setForm({ ...form, discount_value: e.target.value })} required />
                </div>
              </div>

              {(form.type === 'product' || form.type === 'volume') && (
                <div className="form-group">
                  <label>Producto *</label>
                  <select className="input" value={form.product_id} onChange={e => setForm({ ...form, product_id: e.target.value })} required>
                    <option value="">Seleccionar...</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              )}

              {form.type === 'category' && (
                <div className="form-group">
                  <label>Categoría *</label>
                  <select className="input" value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })} required>
                    <option value="">Seleccionar...</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              )}

              {form.type === 'volume' && (
                <div className="form-group">
                  <label>Cantidad mínima *</label>
                  <input className="input" type="number" min="2" value={form.min_quantity} onChange={e => setForm({ ...form, min_quantity: e.target.value })} required />
                </div>
              )}

              {form.type === 'promo_code' && (
                <div className="form-group">
                  <label>Código promocional *</label>
                  <input className="input" value={form.promo_code} onChange={e => setForm({ ...form, promo_code: e.target.value.toUpperCase() })} placeholder="EJ: VERANO2026" required />
                </div>
              )}

              <div className="form-row">
                <div className="form-group">
                  <label>Fecha inicio</label>
                  <input className="input" type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Fecha fin</label>
                  <input className="input" type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} />
                </div>
              </div>

              {form.type === 'promo_code' && (
                <div className="form-group">
                  <label>Máximo de usos</label>
                  <input className="input" type="number" min="1" value={form.max_uses} onChange={e => setForm({ ...form, max_uses: e.target.value })} placeholder="Ilimitado" />
                </div>
              )}

              <label className="checkbox-label">
                <input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} />
                Promoción activa
              </label>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? <Loader size={16} className="spin" /> : (editing ? 'Guardar cambios' : 'Crear promoción')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, Package, AlertTriangle, Upload, Download, Database } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

interface Category { id: number; name: string; color: string; }
interface CatalogProduct { id: string; name: string; barcode: string; price: number; category: string; description: string; }

interface Product {
  id:          number;
  name:        string;
  price:       number;
  cost:        number;
  stock:       number;
  minStock:    number;
  barcode:     string;
  active:      boolean;
  isBulk:      boolean;
  unit:        string;
  category:    Category | null;
  category_id: number | null;
}

const fmt = (n: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n);

const emptyForm = { name: '', price: '', cost: '', stock: '', minStock: '5', barcode: '', description: '', category_id: '', isBulk: false, unit: 'pieza' };

export default function Products() {
  const { isAdmin } = useAuth();
  const [products,   setProducts]   = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search,     setSearch]     = useState('');
  const [loading,    setLoading]    = useState(true);
  const [showModal,  setShowModal]  = useState(false);
  const [editing,    setEditing]    = useState<Product | null>(null);
  const [form,       setForm]       = useState(emptyForm);
  const [saving,     setSaving]     = useState(false);
  const [importing,  setImporting]  = useState(false);
  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogResults, setCatalogResults] = useState<CatalogProduct[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    const [p, c] = await Promise.all([api.get('/products'), api.get('/categories')]);
    setProducts(p.data);
    setCategories(c.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit   = (p: Product) => {
    setEditing(p);
    setForm({ 
      name: p.name, 
      price: String(p.price), 
      cost: String(p.cost ?? 0), 
      stock: String(p.stock), 
      minStock: String(p.minStock), 
      barcode: p.barcode, 
      description: '', 
      category_id: String(p.category_id ?? ''),
      isBulk: p.isBulk,
      unit: p.unit
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { 
        ...form, 
        price: parseFloat(form.price), 
        cost: parseFloat(form.cost) || 0, 
        stock: parseInt(form.stock), 
        minStock: parseInt(form.minStock),
        isBulk: form.isBulk,
        unit: form.unit
      };
      if (editing) await api.put(`/products/${editing.id}`, payload);
      else          await api.post('/products', payload);
      setShowModal(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.error ?? 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Desactivar este producto?')) return;
    await api.delete(`/products/${id}`);
    load();
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const { data } = await api.post('/products/import', formData);
      alert(`Importados ${data.imported} de ${data.total} productos`);
      if (data.errors?.length) alert('Errores: ' + data.errors.join(', '));
      load();
    } catch (err: any) {
      alert(err.response?.data?.error ?? 'Error al importar');
    } finally {
      setImporting(false);
    }
  };

  const handleCatalogSearch = async () => {
    setCatalogLoading(true);
    try {
      const { data } = await api.get('/catalog/search', { params: { q: catalogSearch } });
      setCatalogResults(data);
    } catch (err: any) {
      alert(err.response?.data?.error ?? 'Error al buscar en catálogo');
    } finally {
      setCatalogLoading(false);
    }
  };

  const handleCatalogImport = async (catalogId: string) => {
    try {
      await api.post('/catalog/import', { catalogId });
      alert('Producto importado exitosamente');
      setShowCatalogModal(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.error ?? 'Error al importar producto');
    }
  };

  const stockStatus = (p: Product) => {
    if (p.stock === 0)           return <span className="badge badge-danger">Sin stock</span>;
    if (p.stock <= p.minStock)   return <span className="badge badge-warning"><AlertTriangle size={10} /> Bajo</span>;
    return <span className="badge badge-success">OK</span>;
  };

  return (
    <div className="page-area">
      <div className="flex-between mb-6">
        <div>
          <h1 className="page-title">Productos</h1>
          <p className="page-subtitle">{products.length} productos registrados</p>
        </div>
        {isAdmin && (
          <div style={{ display: 'flex', gap: 8 }}>
            <label className="btn btn-secondary" style={{ cursor: importing ? 'not-allowed' : 'pointer' }}>
              {importing ? <span className="spinner" style={{ width: 16, height: 16 }} /> : <><Upload size={16} /> Importar Excel</>}
              <input type="file" accept=".xlsx,.xls" onChange={handleImport} disabled={importing} hidden />
            </label>
            <button className="btn btn-secondary" onClick={() => setShowCatalogModal(true)}>
              <Database size={16} /> Catálogo
            </button>
            <button id="add-product-btn" className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} /> Nuevo producto
            </button>
          </div>
        )}
      </div>

      {/* Search */}
      <div className="card mb-6">
        <div className="input-with-icon" style={{ maxWidth: 400 }}>
          <Search size={16} className="input-icon" />
          <input id="products-search" className="input" placeholder="Buscar por nombre..." value={search} onChange={e => setSearch(e.target.value)} />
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
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Estado</th>
                {isAdmin && <th>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 36, height: 36, background: p.category?.color ?? 'var(--bg-elevated)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Package size={16} color="#fff" />
                      </div>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: '.875rem' }}>{p.name}</p>
                        {p.barcode && <p style={{ fontSize: '.72rem', color: 'var(--text-muted)' }}>{p.barcode}</p>}
                      </div>
                    </div>
                  </td>
                  <td>
                    {p.category
                      ? <span className="badge" style={{ background: p.category.color + '22', color: p.category.color }}>{p.category.name}</span>
                      : <span className="badge badge-info">Sin categoría</span>}
                  </td>
                  <td style={{ fontWeight: 600 }}>{fmt(p.price)}</td>
                  <td>{p.stock}</td>
                  <td>{stockStatus(p)}</td>
                  {isAdmin && (
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(p)} title="Editar">
                          <Edit2 size={14} />
                        </button>
                        <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(p.id)} title="Eliminar">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No se encontraron productos</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">{editing ? 'Editar' : 'Nuevo'} Producto</h2>
            <div className="grid-2">
              <div className="input-group">
                <label className="input-label">Nombre *</label>
                <input id="product-name" className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nombre del producto" />
              </div>
              <div className="input-group">
                <label className="input-label">Precio venta *</label>
                <input id="product-price" className="input" type="number" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0.00" />
              </div>
              <div className="input-group">
                <label className="input-label">Costo</label>
                <input id="product-cost" className="input" type="number" step="0.01" value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value })} placeholder="0.00" />
              </div>
              <div className="input-group">
                <label className="input-label">Stock</label>
                <input id="product-stock" className="input" type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="0" />
              </div>
              <div className="input-group">
                <label className="input-label">Stock mínimo</label>
                <input id="product-min-stock" className="input" type="number" value={form.minStock} onChange={e => setForm({ ...form, minStock: e.target.value })} placeholder="5" />
              </div>
              <div className="input-group">
                <label className="input-label">Código de barras</label>
                <input id="product-barcode" className="input" value={form.barcode} onChange={e => setForm({ ...form, barcode: e.target.value })} placeholder="Opcional" />
              </div>
              <div className="input-group">
                <label className="input-label">Categoría</label>
                <select id="product-category" className="input" value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}>
                  <option value="">Sin categoría</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Venta a granel</label>
                <select id="product-is-bulk" className="input" value={form.isBulk.toString()} onChange={e => setForm({ ...form, isBulk: e.target.value === 'true' })}>
                  <option value="false">No (por unidad)</option>
                  <option value="true">Sí (por peso)</option>
                </select>
              </div>
              {form.isBulk && (
                <div className="input-group">
                  <label className="input-label">Unidad de medida</label>
                  <select id="product-unit" className="input" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                    <option value="kg">Kilogramos (kg)</option>
                    <option value="g">Gramos (g)</option>
                    <option value="lb">Libras (lb)</option>
                    <option value="oz">Onzas (oz)</option>
                  </select>
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancelar</button>
              <button id="save-product-btn" className="btn btn-primary" style={{ flex: 2, justifyContent: 'center' }} onClick={handleSave} disabled={saving}>
                {saving ? <span className="spinner" /> : (editing ? 'Guardar cambios' : 'Crear producto')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Catalog Modal */}
      {showCatalogModal && (
        <div className="modal-overlay" onClick={() => setShowCatalogModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Catálogo Masivo de Productos</h2>
            <div className="input-group mb-4">
              <label className="input-label">Buscar producto</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="input"
                  value={catalogSearch}
                  onChange={e => setCatalogSearch(e.target.value)}
                  placeholder="Nombre, código de barras o categoría"
                  onKeyDown={e => e.key === 'Enter' && handleCatalogSearch()}
                />
                <button className="btn btn-primary" onClick={handleCatalogSearch} disabled={catalogLoading}>
                  {catalogLoading ? <span className="spinner" /> : <Search size={16} />}
                </button>
              </div>
            </div>

            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {catalogResults.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>
                  {catalogLoading ? 'Buscando...' : 'No hay resultados. Realiza una búsqueda.'}
                </p>
              ) : (
                catalogResults.map(product => (
                  <div key={product.id} style={{ 
                    padding: 12, 
                    border: '1px solid var(--border)', 
                    borderRadius: 8, 
                    marginBottom: 8,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{product.name}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {product.barcode} • {product.category}
                      </div>
                      <div style={{ fontSize: '0.85rem' }}>
                        {fmt(product.price)}
                      </div>
                    </div>
                    <button 
                      className="btn btn-sm btn-primary"
                      onClick={() => handleCatalogImport(product.id)}
                    >
                      Importar
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowCatalogModal(false)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

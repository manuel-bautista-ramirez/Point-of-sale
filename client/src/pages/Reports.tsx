import { useEffect, useState, useCallback } from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  TrendingUp, ShoppingBag, Calendar, Package, Users,
  DollarSign, Download, Printer, AlertTriangle, BarChart2, MapPin,
} from 'lucide-react';
import api from '../api/axios';
import { downloadCsv, printReport } from '../utils/exportReport';
import './Reports.css';

const fmt = (n: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n);

type Tab = 'ventas' | 'productos' | 'inventario' | 'cajeros' | 'ganancias';

interface Location {
  id: number;
  name: string;
  is_active: boolean;
}

const TABS: { id: Tab; label: string; icon: typeof TrendingUp }[] = [
  { id: 'ventas',     label: 'Ventas',      icon: TrendingUp },
  { id: 'productos',  label: 'Productos',   icon: BarChart2 },
  { id: 'inventario', label: 'Inventario',  icon: Package },
  { id: 'cajeros',    label: 'Cajeros',     icon: Users },
  { id: 'ganancias',  label: 'Ganancias',   icon: DollarSign },
];

function dateParams(from: string, to: string, days: number) {
  if (from && to) return { from, to };
  return { days: days || 30 };
}

export default function Reports() {
  const [tab,      setTab]      = useState<Tab>('ventas');
  const [from,     setFrom]     = useState('');
  const [to,       setTo]       = useState('');
  const [days,     setDays]     = useState(30);
  const [loading,  setLoading]  = useState(true);
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<number | null>(null);

  const [summary,    setSummary]    = useState<any>(null);
  const [byDay,      setByDay]      = useState<any[]>([]);
  const [topProds,   setTopProds]   = useState<any[]>([]);
  const [bottomProds,setBottomProds]= useState<any[]>([]);
  const [inventory,  setInventory]  = useState<any>(null);
  const [cashiers,   setCashiers]   = useState<any[]>([]);
  const [profit,     setProfit]     = useState<any>(null);

  const params = dateParams(from, to, days);

  useEffect(() => {
    api.get('/locations').then(r => {
      const active = r.data.filter((l: Location) => l.is_active);
      setLocations(active);
    }).catch(() => setLocations([]));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const locationParam = selectedLocation ? { location_id: selectedLocation } : {};
      const finalParams = { ...params, ...locationParam };
      
      const [sum, day, top, bottom, inv, cash, prof] = await Promise.all([
        api.get('/reports/summary',    { params: finalParams }),
        api.get('/reports/sales-by-day',{ params: finalParams }),
        api.get('/reports/products',   { params: { ...finalParams, order: 'desc', limit: 10 } }),
        api.get('/reports/products',   { params: { ...finalParams, order: 'asc',  limit: 10 } }),
        api.get('/reports/inventory'),
        api.get('/reports/cashiers',   { params: finalParams }),
        api.get('/reports/profit',     { params: finalParams }),
      ]);
      setSummary(sum.data);
      setByDay(day.data);
      setTopProds(top.data);
      setBottomProds(bottom.data);
      setInventory(inv.data);
      setCashiers(cash.data);
      setProfit(prof.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [from, to, days, selectedLocation]);

  useEffect(() => { load(); }, [load]);

  const setPreset = (d: number) => { setDays(d); setFrom(''); setTo(''); };

  const exportType = tab === 'ventas' ? 'sales'
    : tab === 'productos' ? 'products'
    : tab === 'inventario' ? 'inventory'
    : tab === 'cajeros' ? 'cashiers'
    : 'profit';

  const handleExportCsv = () => downloadCsv(exportType, from, to, days, tab === 'productos' ? 'desc' : undefined);
  const handlePrintPdf  = () => printReport(`Reporte POS — ${TABS.find(t => t.id === tab)?.label}`);

  const periodLabel = from && to ? `${from} → ${to}` : `Últimos ${days} días`;

  return (
    <div className="page-area reports-page">
      {/* Header */}
      <div className="reports-header">
        <div>
          <h1 className="page-title">Reportes</h1>
          <p className="page-subtitle">Análisis avanzado · {periodLabel}</p>
        </div>
        <div className="reports-actions">
          <button className="btn btn-ghost btn-sm" onClick={handleExportCsv}>
            <Download size={14} /> Excel (CSV)
          </button>
          <button className="btn btn-ghost btn-sm" onClick={handlePrintPdf}>
            <Printer size={14} /> PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="reports-filters card mb-6">
        <div className="filter-presets">
          {[7, 14, 30, 90].map(d => (
            <button key={d} className={`btn btn-sm ${!from && days === d ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setPreset(d)}>
              {d}d
            </button>
          ))}
        </div>
        <div className="filter-dates">
          <div className="input-group">
            <label className="input-label">Desde</label>
            <input className="input" type="date" value={from} onChange={e => { setFrom(e.target.value); setDays(0); }} />
          </div>
          <div className="input-group">
            <label className="input-label">Hasta</label>
            <input className="input" type="date" value={to} onChange={e => { setTo(e.target.value); setDays(0); }} />
          </div>
          {(from || to) && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setFrom(''); setTo(''); setDays(30); }}>
              Limpiar fechas
            </button>
          )}
        </div>
        {locations.length > 0 && (
          <div className="filter-location">
            <div className="input-group">
              <label className="input-label"><MapPin size={14} /> Ubicación</label>
              <select
                className="input"
                value={selectedLocation || ''}
                onChange={e => setSelectedLocation(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">Todas las ubicaciones</option>
                {locations.map(loc => (
                  <option key={loc.id} value={loc.id}>{loc.name}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="reports-tabs mb-6">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`reports-tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex-center" style={{ padding: 80 }}>
          <span className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
        </div>
      ) : (
        <div id="report-print-area">
          {/* ── VENTAS ── */}
          {tab === 'ventas' && (
            <>
              <div className="grid-4 mb-6">
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: 'rgba(99,102,241,.12)' }}>
                    <TrendingUp size={22} color="var(--accent)" />
                  </div>
                  <div className="stat-info">
                    <p className="label">Ingresos totales</p>
                    <p className="value" style={{ color: 'var(--accent)' }}>{fmt(summary?.total ?? 0)}</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: 'rgba(16,185,129,.12)' }}>
                    <ShoppingBag size={22} color="var(--success)" />
                  </div>
                  <div className="stat-info">
                    <p className="label">Transacciones</p>
                    <p className="value" style={{ color: 'var(--success)' }}>{summary?.count ?? 0}</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: 'rgba(59,130,246,.12)' }}>
                    <Calendar size={22} color="var(--info)" />
                  </div>
                  <div className="stat-info">
                    <p className="label">Ticket promedio</p>
                    <p className="value" style={{ color: 'var(--info)' }}>{fmt(summary?.avgTicket ?? 0)}</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: 'rgba(245,158,11,.12)' }}>
                    <DollarSign size={22} color="var(--warning)" />
                  </div>
                  <div className="stat-info">
                    <p className="label">Descuentos</p>
                    <p className="value" style={{ color: 'var(--warning)' }}>{fmt(summary?.discount ?? 0)}</p>
                  </div>
                </div>
              </div>

              <div className="card mb-6">
                <h3 className="report-section-title">Ingresos diarios</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={byDay}>
                    <defs>
                      <linearGradient id="gradSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid rgba(255,255,255,.07)', borderRadius: 8 }} formatter={(v: any) => [fmt(Number(v)), 'Ingresos']} />
                    <Area type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2} fill="url(#gradSales)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="table-wrap">
                <table>
                  <thead><tr><th>Fecha</th><th>Transacciones</th><th>Total</th><th>Descuentos</th></tr></thead>
                  <tbody>
                    {byDay.map((d: any) => (
                      <tr key={d.date}>
                        <td>{d.date}</td>
                        <td>{d.count}</td>
                        <td>{fmt(Number(d.total))}</td>
                        <td>{fmt(Number(d.discount ?? 0))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* ── PRODUCTOS ── */}
          {tab === 'productos' && (
            <div className="grid-2 gap-6">
              <div className="card">
                <h3 className="report-section-title">Más vendidos</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={topProds.map((p: any) => ({ name: p.product?.name ?? '', qty: Number(p.totalQty ?? 0) }))} layout="vertical" margin={{ left: 80 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} width={80} />
                    <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid rgba(255,255,255,.07)', borderRadius: 8 }} />
                    <Bar dataKey="qty" fill="#10b981" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="card">
                <h3 className="report-section-title">Menos vendidos</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={bottomProds.map((p: any) => ({ name: p.product?.name ?? '', qty: Number(p.totalQty ?? 0) }))} layout="vertical" margin={{ left: 80 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} width={80} />
                    <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid rgba(255,255,255,.07)', borderRadius: 8 }} />
                    <Bar dataKey="qty" fill="#ef4444" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* ── INVENTARIO ── */}
          {tab === 'inventario' && inventory && (
            <>
              <div className="grid-4 mb-6">
                <div className="stat-card">
                  <p className="label">Productos activos</p>
                  <p className="value">{inventory.summary.totalProducts}</p>
                </div>
                <div className="stat-card">
                  <p className="label">Valor inventario</p>
                  <p className="value" style={{ color: 'var(--accent)' }}>{fmt(inventory.summary.totalStockValue)}</p>
                </div>
                <div className="stat-card">
                  <p className="label">Stock bajo</p>
                  <p className="value" style={{ color: 'var(--warning)' }}>{inventory.summary.lowStockCount}</p>
                </div>
                <div className="stat-card">
                  <p className="label">Sin stock</p>
                  <p className="value" style={{ color: 'var(--danger)' }}>{inventory.summary.outOfStockCount}</p>
                </div>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Producto</th><th>Categoría</th><th>Stock</th>
                      <th>Precio</th><th>Costo</th><th>Valor</th><th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.products.map((p: any) => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>{p.category}</td>
                        <td>{p.stock} / {p.minStock}</td>
                        <td>{fmt(p.price)}</td>
                        <td>{fmt(p.cost)}</td>
                        <td>{fmt(p.stockValue)}</td>
                        <td>
                          {p.status === 'out' && <span className="badge badge-danger">Sin stock</span>}
                          {p.status === 'low' && <span className="badge badge-warning"><AlertTriangle size={10} /> Bajo</span>}
                          {p.status === 'ok'  && <span className="badge badge-success">OK</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* ── CAJEROS ── */}
          {tab === 'cajeros' && (
            <>
              <div className="card mb-6">
                <h3 className="report-section-title">Ventas por cajero</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={cashiers}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid rgba(255,255,255,.07)', borderRadius: 8 }} formatter={(v: any) => [fmt(Number(v)), 'Total']} />
                    <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Cajero</th><th>Rol</th><th>Ventas</th><th>Total</th><th>Descuentos</th><th>Ticket prom.</th></tr></thead>
                  <tbody>
                    {cashiers.map((c: any) => (
                      <tr key={c.user_id ?? c.name}>
                        <td>{c.name}</td>
                        <td><span className="badge badge-info">{c.role === 'admin' ? 'Admin' : 'Cajero'}</span></td>
                        <td>{c.count}</td>
                        <td>{fmt(c.total)}</td>
                        <td>{fmt(c.discount ?? 0)}</td>
                        <td>{fmt(c.avgTicket)}</td>
                      </tr>
                    ))}
                    {cashiers.length === 0 && (
                      <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Sin ventas en el período</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* ── GANANCIAS ── */}
          {tab === 'ganancias' && profit && (
            <>
              <div className="grid-4 mb-6">
                <div className="stat-card">
                  <p className="label">Ingresos netos</p>
                  <p className="value" style={{ color: 'var(--accent)' }}>{fmt(profit.netRevenue)}</p>
                </div>
                <div className="stat-card">
                  <p className="label">Costo total</p>
                  <p className="value" style={{ color: 'var(--danger)' }}>{fmt(profit.totalCost)}</p>
                </div>
                <div className="stat-card">
                  <p className="label">Ganancia</p>
                  <p className="value" style={{ color: 'var(--success)' }}>{fmt(profit.profit)}</p>
                </div>
                <div className="stat-card">
                  <p className="label">Margen</p>
                  <p className="value" style={{ color: 'var(--info)' }}>{profit.margin}%</p>
                </div>
              </div>

              <div className="card mb-6">
                <h3 className="report-section-title">Ganancias diarias</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={profit.byDay}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid rgba(255,255,255,.07)', borderRadius: 8 }} formatter={(v: any) => fmt(Number(v))} />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" name="Ingresos" stroke="#6366f1" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="cost"    name="Costos"   stroke="#ef4444" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="profit"  name="Ganancia" stroke="#10b981" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="card">
                <h3 className="report-section-title">Productos más rentables</h3>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Producto</th><th>Unidades</th><th>Ingresos</th><th>Costo</th><th>Ganancia</th></tr></thead>
                    <tbody>
                      {profit.topProfitable.map((p: any, i: number) => (
                        <tr key={i}>
                          <td>{p.name}</td>
                          <td>{p.qty}</td>
                          <td>{fmt(p.revenue)}</td>
                          <td>{fmt(p.cost)}</td>
                          <td style={{ color: 'var(--success)', fontWeight: 600 }}>{fmt(p.profit)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

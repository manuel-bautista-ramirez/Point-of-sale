import { useEffect, useState } from 'react';
import {
  TrendingUp, ShoppingCart, Package, AlertTriangle,
  DollarSign, ArrowUpRight,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

interface Summary {
  count: number;
  total: number;
}

interface SummaryData {
  today: Summary;
  week:  Summary;
  month: Summary;
  lowStockCount: number;
}

interface TopProduct {
  product_id:   number;
  totalQty:     string;
  totalRevenue: string;
  product:      { id: number; name: string; price: number };
}

interface DayData { date: string; count: string; total: string; }

const fmt = (n: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n);

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary]   = useState<SummaryData | null>(null);
  const [topProds, setTopProds] = useState<TopProduct[]>([]);
  const [byDay,    setByDay]    = useState<DayData[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/reports/summary', { params: { days: 1 } }),
      api.get('/reports/summary', { params: { days: 7 } }),
      api.get('/reports/summary', { params: { days: 30 } }),
      api.get('/reports/top-products?limit=6'),
      api.get('/reports/sales-by-day?days=14'),
    ]).then(([today, week, month, t, d]) => {
      setSummary({
        today: { count: today.data.count, total: today.data.total },
        week:  { count: week.data.count,  total: week.data.total },
        month: { count: month.data.count, total: month.data.total },
        lowStockCount: today.data.lowStockCount,
      });
      setTopProds(t.data);
      setByDay(d.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex-center" style={{ height: '60vh' }}>
      <span className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
    </div>
  );

  const statCards = [
    {
      label: 'Ventas Hoy',
      value: fmt(summary?.today.total ?? 0),
      sub:   `${summary?.today.count ?? 0} transacciones`,
      icon: DollarSign, color: '#6366f1', bg: 'rgba(99,102,241,.12)',
    },
    {
      label: 'Ventas esta Semana',
      value: fmt(summary?.week.total ?? 0),
      sub:   `${summary?.week.count ?? 0} transacciones`,
      icon: TrendingUp, color: '#10b981', bg: 'rgba(16,185,129,.12)',
    },
    {
      label: 'Ventas este Mes',
      value: fmt(summary?.month.total ?? 0),
      sub:   `${summary?.month.count ?? 0} transacciones`,
      icon: ShoppingCart, color: '#3b82f6', bg: 'rgba(59,130,246,.12)',
    },
    {
      label: 'Stock Bajo',
      value: String(summary?.lowStockCount ?? 0),
      sub:   'productos con stock bajo',
      icon: AlertTriangle, color: '#f59e0b', bg: 'rgba(245,158,11,.12)',
    },
  ];

  return (
    <div className="page-area">
      {/* Header */}
      <div className="dashboard-header mb-6">
        <div>
          <span className="dashboard-badge">Operación del día</span>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Bienvenido, {user?.name} 👋</p>
        </div>
        <div className="dashboard-header-pill">
          <span className="dashboard-pill-dot" />
          Sistema activo
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid-4 mb-6">
        {statCards.map(({ label, value, sub, icon: Icon, color, bg }) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon" style={{ background: bg }}>
              <Icon size={22} color={color} />
            </div>
            <div className="stat-info">
              <p className="label">{label}</p>
              <p className="value" style={{ color }}>{value}</p>
              <p className="sub">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="dashboard-charts">
        {/* Area chart */}
        <div className="card">
          <div className="flex-between mb-4">
            <div>
              <h3 className="chart-title">Ventas (últimos 14 días)</h3>
              <p className="page-subtitle">Ingresos diarios</p>
            </div>
            <Package size={18} color="var(--text-muted)" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={byDay} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{ background: '#1a1d27', border: '1px solid rgba(255,255,255,.07)', borderRadius: 8 }}
                formatter={(v: any) => [fmt(Number(v)), 'Total']}
              />
              <Area type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2} fill="url(#colorTotal)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Bar chart - top products */}
        <div className="card">
          <div className="flex-between mb-4">
            <div>
              <h3 className="chart-title">Productos más vendidos</h3>
              <p className="page-subtitle">Últimos 30 días</p>
            </div>
            <ArrowUpRight size={18} color="var(--text-muted)" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topProds.map(p => ({ name: p.product.name, qty: Number(p.totalQty) }))} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{ background: '#1a1d27', border: '1px solid rgba(255,255,255,.07)', borderRadius: 8 }}
                formatter={(v: any) => [v, 'Unidades']}
              />
              <Bar dataKey="qty" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

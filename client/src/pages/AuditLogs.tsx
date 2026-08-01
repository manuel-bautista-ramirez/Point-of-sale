import { useState, useEffect, useMemo } from 'react';
import { Shield, Search, Filter, Calendar, User, Activity, CheckCircle, XCircle, Download } from 'lucide-react';
import api from '../api/axios';
import './AuditLogs.css';

interface AuditLog {
  id: number;
  action: string;
  entity: string;
  entity_id: number | null;
  details: string | null;
  ip_address: string | null;
  user_agent: string | null;
  status: string;
  error_message: string | null;
  createdAt: string;
  user: {
    id: number;
    name: string;
    email: string;
  };
}

interface AuditStats {
  total: number;
  success: number;
  failure: number;
  by_action: { action: string; count: number }[];
  by_entity: { entity: string; count: number }[];
  by_user: { user_id: number; count: number; user: { name: string } }[];
}

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  
  const [filters, setFilters] = useState({
    action: '',
    entity: '',
    user_id: '',
    start_date: '',
    end_date: '',
  });

  useEffect(() => {
    loadLogs();
    loadStats();
  }, [page, filters.action, filters.entity, filters.user_id, filters.start_date, filters.end_date]);

  const loadLogs = async () => {
    try {
      const params: Record<string, string> = { page: page.toString() };
      if (filters.action) params.action = filters.action;
      if (filters.entity) params.entity = filters.entity;
      if (filters.user_id) params.user_id = filters.user_id;
      if (filters.start_date) params.start_date = filters.start_date;
      if (filters.end_date) params.end_date = filters.end_date;
      
      const { data } = await api.get('/audit', { params });
      setLogs(data.data);
      setTotal(data.total);
    } catch (error) {
      console.error('Error cargando logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const params: Record<string, string> = {};
      if (filters.start_date) params.start_date = filters.start_date;
      if (filters.end_date) params.end_date = filters.end_date;
      
      const { data } = await api.get('/audit/stats', { params });
      setStats(data);
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    }
  };

  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      login: 'Login',
      logout: 'Logout',
      create: 'Crear',
      update: 'Actualizar',
      delete: 'Eliminar',
      sale: 'Venta',
      refund: 'Devolución',
      shift_open: 'Abrir Turno',
      shift_close: 'Cerrar Turno',
      payment: 'Pago',
      invoice: 'Factura',
      service_payment: 'Pago de Servicio',
      export: 'Exportar',
      other: 'Otro',
    };
    return labels[action] || action;
  };

  const getEntityLabel = (entity: string) => {
    const labels: Record<string, string> = {
      user: 'Usuario',
      product: 'Producto',
      category: 'Categoría',
      sale: 'Venta',
      shift: 'Turno',
      invoice: 'Factura',
      promotion: 'Promoción',
      supplier: 'Proveedor',
      payment_method: 'Método de Pago',
      location: 'Ubicación',
      service_payment: 'Pago de Servicio',
      other: 'Otro',
    };
    return labels[entity] || entity;
  };

  const getStatusIcon = (status: string) => {
    return status === 'success' ? (
      <CheckCircle size={16} className="status-success" />
    ) : (
      <XCircle size={16} className="status-failure" />
    );
  };

  const handleExport = () => {
    const csvContent = [
      ['Fecha', 'Usuario', 'Acción', 'Entidad', 'ID Entidad', 'Estado', 'IP', 'Detalles'].join(','),
      ...logs.map(log => [
        new Date(log.createdAt).toLocaleString('es-MX'),
        log.user.name,
        getActionLabel(log.action),
        getEntityLabel(log.entity),
        log.entity_id || '',
        log.status,
        log.ip_address || '',
        log.details || '',
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit_logs_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div className="audit-logs-container">
      <div className="audit-logs-header">
        <h1>Auditoría y Trazabilidad</h1>
        <button className="btn-primary" onClick={handleExport}>
          <Download size={20} />
          Exportar CSV
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="audit-stats-grid">
          <div className="stat-card">
            <div className="stat-icon total"><Activity size={24} /></div>
            <div className="stat-info">
              <div className="stat-value">{stats.total}</div>
              <div className="stat-label">Total Logs</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon success"><CheckCircle size={24} /></div>
            <div className="stat-info">
              <div className="stat-value">{stats.success}</div>
              <div className="stat-label">Exitosos</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon failure"><XCircle size={24} /></div>
            <div className="stat-info">
              <div className="stat-value">{stats.failure}</div>
              <div className="stat-label">Fallidos</div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="audit-filters">
        <div className="filter-group">
          <label>Acción:</label>
          <select value={filters.action} onChange={e => setFilters({ ...filters, action: e.target.value })}>
            <option value="">Todas</option>
            <option value="login">Login</option>
            <option value="logout">Logout</option>
            <option value="create">Crear</option>
            <option value="update">Actualizar</option>
            <option value="delete">Eliminar</option>
            <option value="sale">Venta</option>
            <option value="refund">Devolución</option>
            <option value="shift_open">Abrir Turno</option>
            <option value="shift_close">Cerrar Turno</option>
            <option value="payment">Pago</option>
            <option value="invoice">Factura</option>
            <option value="service_payment">Pago de Servicio</option>
            <option value="export">Exportar</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Entidad:</label>
          <select value={filters.entity} onChange={e => setFilters({ ...filters, entity: e.target.value })}>
            <option value="">Todas</option>
            <option value="user">Usuario</option>
            <option value="product">Producto</option>
            <option value="category">Categoría</option>
            <option value="sale">Venta</option>
            <option value="shift">Turno</option>
            <option value="invoice">Factura</option>
            <option value="promotion">Promoción</option>
            <option value="supplier">Proveedor</option>
            <option value="payment_method">Método de Pago</option>
            <option value="location">Ubicación</option>
            <option value="service_payment">Pago de Servicio</option>
          </select>
        </div>
        <div className="filter-group">
          <label>ID Usuario:</label>
          <input
            type="text"
            value={filters.user_id}
            onChange={e => setFilters({ ...filters, user_id: e.target.value })}
            placeholder="ID del usuario"
          />
        </div>
        <div className="filter-group">
          <label>Desde:</label>
          <input
            type="date"
            value={filters.start_date}
            onChange={e => setFilters({ ...filters, start_date: e.target.value })}
          />
        </div>
        <div className="filter-group">
          <label>Hasta:</label>
          <input
            type="date"
            value={filters.end_date}
            onChange={e => setFilters({ ...filters, end_date: e.target.value })}
          />
        </div>
        <button className="btn-secondary" onClick={() => setFilters({ action: '', entity: '', user_id: '', start_date: '', end_date: '' })}>
          Limpiar Filtros
        </button>
      </div>

      {/* Logs Table */}
      <div className="audit-logs-table">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Usuario</th>
              <th>Acción</th>
              <th>Entidad</th>
              <th>ID Entidad</th>
              <th>Estado</th>
              <th>IP</th>
              <th>Detalles</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <tr key={log.id}>
                <td>{new Date(log.createdAt).toLocaleString('es-MX')}</td>
                <td>
                  <div className="user-cell">
                    <User size={16} />
                    <span>{log.user.name}</span>
                  </div>
                </td>
                <td>{getActionLabel(log.action)}</td>
                <td>{getEntityLabel(log.entity)}</td>
                <td>{log.entity_id || '-'}</td>
                <td>
                  <div className="status-cell">
                    {getStatusIcon(log.status)}
                    <span>{log.status === 'success' ? 'Éxito' : 'Fallo'}</span>
                  </div>
                </td>
                <td>{log.ip_address || '-'}</td>
                <td className="details-cell">{log.details || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="audit-pagination">
        <button
          className="btn-secondary"
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          Anterior
        </button>
        <span>Página {page} de {Math.ceil(total / 50)}</span>
        <button
          className="btn-secondary"
          disabled={page >= Math.ceil(total / 50)}
          onClick={() => setPage(page + 1)}
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}

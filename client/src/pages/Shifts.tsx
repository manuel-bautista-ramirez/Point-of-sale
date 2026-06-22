import { useEffect, useState, useCallback } from 'react';
import {
  Wallet, Lock, Unlock, ArrowDownCircle, ArrowUpCircle,
  History, FileText, AlertTriangle, CheckCircle, X, Loader, Printer,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { printReport } from '../utils/exportReport';
import './Shifts.css';

const fmt = (n: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n);

const fmtDate = (d: string) =>
  new Date(d).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });

interface ActiveSummary {
  shift: any;
  expectedCash: number;
  saleCount: number;
  totalSales: number;
  byMethod: { cash: number; card: number; credit: number };
}

export default function Shifts() {
  const { user, isAdmin } = useAuth();
  const [active,      setActive]      = useState<ActiveSummary | null>(null);
  const [history,     setHistory]     = useState<any[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [initialCash, setInitialCash] = useState('');
  const [opening,     setOpening]     = useState(false);

  const [showClose,    setShowClose]    = useState(false);
  const [finalCash,    setFinalCash]    = useState('');
  const [closeNotes,   setCloseNotes]   = useState('');
  const [closing,      setClosing]      = useState(false);
  const [diffWarning,  setDiffWarning]  = useState<any>(null);

  const [movType,  setMovType]  = useState<'entry' | 'withdrawal'>('entry');
  const [movAmt,   setMovAmt]   = useState('');
  const [movDesc,  setMovDesc]  = useState('');
  const [movSaving,setMovSaving]= useState(false);

  const [detail,     setDetail]     = useState<any>(null);
  const [showDetail, setShowDetail] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [act, hist] = await Promise.all([
        api.get('/shifts/active'),
        api.get('/shifts/history?limit=20'),
      ]);
      setActive(act.data);
      setHistory(hist.data.data ?? hist.data);
    } catch {
      setActive(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleOpen = async () => {
    setOpening(true);
    try {
      await api.post('/shifts/open', { initialCash: parseFloat(initialCash) || 0 });
      setInitialCash('');
      load();
    } catch (err: any) {
      alert(err.response?.data?.error ?? 'Error al abrir caja');
    } finally {
      setOpening(false);
    }
  };

  const handleMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    setMovSaving(true);
    try {
      await api.post('/shifts/transactions', {
        type: movType,
        amount: parseFloat(movAmt),
        description: movDesc,
      });
      setMovAmt('');
      setMovDesc('');
      load();
    } catch (err: any) {
      alert(err.response?.data?.error ?? 'Error al registrar movimiento');
    } finally {
      setMovSaving(false);
    }
  };

  const handleClose = async (force = false) => {
    setClosing(true);
    try {
      const { data } = await api.post('/shifts/close', {
        finalCash: parseFloat(finalCash),
        closeNotes,
        forceClose: force,
      });
      setShowClose(false);
      setDiffWarning(null);
      setFinalCash('');
      setCloseNotes('');
      setDetail(data);
      setShowDetail(true);
      load();
    } catch (err: any) {
      if (err.response?.status === 409) {
        setDiffWarning(err.response.data);
      } else {
        alert(err.response?.data?.error ?? 'Error al cerrar turno');
      }
    } finally {
      setClosing(false);
    }
  };

  const viewReport = async (id: number) => {
    const { data } = await api.get(`/shifts/${id}/report`);
    setDetail(data);
    setShowDetail(true);
  };

  const shift = active?.shift;

  return (
    <div className="page-area shifts-page">
      <div className="flex-between mb-6">
        <div>
          <h1 className="page-title">Turnos de Caja</h1>
          <p className="page-subtitle">Apertura, cierre y conciliación de efectivo</p>
        </div>
        {shift && (
          <span className="shift-status-badge open">
            <Unlock size={14} /> Turno activo
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex-center" style={{ padding: 80 }}><Loader size={32} className="spin" /></div>
      ) : !shift ? (
        /* ── ABRIR CAJA ── */
        <div className="card shift-open-card">
          <div className="shift-open-icon"><Lock size={40} opacity={0.3} /></div>
          <h2>No hay turno activo</h2>
          <p className="page-subtitle mb-6">Abre caja para comenzar a registrar ventas</p>
          <div className="shift-open-form">
            <div className="input-group">
              <label className="input-label">Fondo inicial en caja</label>
              <input
                className="input"
                type="number" step="0.01" min="0"
                placeholder="0.00"
                value={initialCash}
                onChange={e => setInitialCash(e.target.value)}
              />
            </div>
            <button className="btn btn-primary btn-lg" onClick={handleOpen} disabled={opening}>
              {opening ? <Loader size={16} className="spin" /> : <><Unlock size={16} /> Abrir caja</>}
            </button>
          </div>
        </div>
      ) : (
        /* ── TURNO ACTIVO ── */
        <>
          <div className="grid-4 mb-6">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(99,102,241,.12)' }}>
                <Wallet size={22} color="var(--accent)" />
              </div>
              <div className="stat-info">
                <p className="label">Efectivo esperado</p>
                <p className="value" style={{ color: 'var(--accent)' }}>{fmt(active!.expectedCash)}</p>
              </div>
            </div>
            <div className="stat-card">
              <p className="label">Fondo inicial</p>
              <p className="value">{fmt(Number(shift.initialCash))}</p>
            </div>
            <div className="stat-card">
              <p className="label">Ventas en efectivo</p>
              <p className="value" style={{ color: 'var(--success)' }}>{fmt(Number(shift.cashSales))}</p>
            </div>
            <div className="stat-card">
              <p className="label">Transacciones</p>
              <p className="value">{active!.saleCount}</p>
            </div>
          </div>

          <div className="shifts-grid mb-6">
            {/* Resumen de ventas */}
            <div className="card">
              <h3 className="shift-section-title">Resumen del turno</h3>
              <div className="shift-breakdown">
                <div className="shift-row"><span>Fondo inicial</span><span>{fmt(Number(shift.initialCash))}</span></div>
                <div className="shift-row"><span>+ Ventas efectivo</span><span>{fmt(Number(shift.cashSales))}</span></div>
                <div className="shift-row"><span>+ Entradas de caja</span><span>{fmt(Number(shift.cashEntries))}</span></div>
                <div className="shift-row"><span>− Retiros de caja</span><span>{fmt(Number(shift.cashWithdrawals))}</span></div>
                <div className="shift-row total"><span>Efectivo esperado</span><span>{fmt(active!.expectedCash)}</span></div>
              </div>
              <div className="shift-pay-methods mt-4">
                <div className="shift-pay-item"><span>Tarjeta</span><span>{fmt(active!.byMethod?.card ?? 0)}</span></div>
                <div className="shift-pay-item"><span>Crédito</span><span>{fmt(active!.byMethod?.credit ?? 0)}</span></div>
                <div className="shift-pay-item"><span>Total ventas</span><span>{fmt(active!.totalSales ?? 0)}</span></div>
              </div>
              <button className="btn btn-danger mt-6" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setShowClose(true)}>
                <Lock size={16} /> Cerrar turno (Corte de caja)
              </button>
            </div>

            {/* Movimientos de caja */}
            <div className="card">
              <h3 className="shift-section-title">Movimiento de efectivo</h3>
              <div className="shift-mov-tabs">
                <button className={`shift-mov-tab ${movType === 'entry' ? 'active' : ''}`} onClick={() => setMovType('entry')}>
                  <ArrowDownCircle size={14} /> Entrada
                </button>
                <button className={`shift-mov-tab ${movType === 'withdrawal' ? 'active' : ''}`} onClick={() => setMovType('withdrawal')}>
                  <ArrowUpCircle size={14} /> Retiro
                </button>
              </div>
              <form onSubmit={handleMovement}>
                <div className="input-group mt-4">
                  <label className="input-label">Monto</label>
                  <input className="input" type="number" step="0.01" min="0.01" value={movAmt} onChange={e => setMovAmt(e.target.value)} required />
                </div>
                <div className="input-group mt-4">
                  <label className="input-label">Descripción</label>
                  <input className="input" value={movDesc} onChange={e => setMovDesc(e.target.value)} placeholder="Motivo del movimiento" required />
                </div>
                <button type="submit" className="btn btn-primary mt-4" style={{ width: '100%', justifyContent: 'center' }} disabled={movSaving}>
                  {movSaving ? <Loader size={16} className="spin" /> : 'Registrar movimiento'}
                </button>
              </form>
            </div>
          </div>
        </>
      )}

      {/* Historial */}
      <div className="card">
        <div className="flex-between mb-4">
          <h3 className="shift-section-title"><History size={18} /> Historial de turnos</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                {isAdmin && <th>Cajero</th>}
                <th>Apertura</th>
                <th>Cierre</th>
                <th>Inicial</th>
                <th>Esperado</th>
                <th>Contado</th>
                <th>Diferencia</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {history.map((s: any) => (
                <tr key={s.id}>
                  <td>#{s.id}</td>
                  {isAdmin && <td>{s.user?.name ?? '—'}</td>}
                  <td>{fmtDate(s.createdAt)}</td>
                  <td>{s.closedAt ? fmtDate(s.closedAt) : '—'}</td>
                  <td>{fmt(Number(s.initialCash))}</td>
                  <td>{fmt(Number(s.expectedCash ?? 0))}</td>
                  <td>{s.finalCash !== null ? fmt(Number(s.finalCash)) : '—'}</td>
                  <td>
                    {s.difference !== null && Number(s.difference) !== 0 ? (
                      <span className={Number(s.difference) > 0 ? 'text-success' : 'text-danger'}>
                        {Number(s.difference) > 0 ? '+' : ''}{fmt(Number(s.difference))}
                      </span>
                    ) : s.closedAt ? (
                      <span className="text-success">✓ Cuadrado</span>
                    ) : '—'}
                  </td>
                  <td>
                    {s.closedAt
                      ? <span className="badge badge-info">Cerrado</span>
                      : <span className="badge badge-success">Abierto</span>}
                  </td>
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={() => viewReport(s.id)}>
                      <FileText size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {history.length === 0 && (
                <tr><td colSpan={10} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Sin turnos registrados</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal cierre */}
      {showClose && shift && (
        <div className="modal-overlay" onClick={() => { setShowClose(false); setDiffWarning(null); }}>
          <div className="modal shift-close-modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Corte de caja</h2>
            <p className="page-subtitle mb-4">Cuenta el efectivo en caja y compáralo con el esperado</p>

            <div className="shift-reconcile-box">
              <div className="shift-row"><span>Efectivo esperado</span><span className="expected">{fmt(active!.expectedCash)}</span></div>
            </div>

            <div className="input-group mt-4">
              <label className="input-label">Efectivo contado en caja *</label>
              <input
                className="input"
                type="number" step="0.01" min="0"
                value={finalCash}
                onChange={e => { setFinalCash(e.target.value); setDiffWarning(null); }}
                placeholder={fmt(active!.expectedCash)}
                autoFocus
              />
              {finalCash && (
                <p className={`shift-diff-preview ${parseFloat(finalCash) - active!.expectedCash === 0 ? 'ok' : parseFloat(finalCash) - active!.expectedCash > 0 ? 'surplus' : 'shortage'}`}>
                  Diferencia: {fmt(parseFloat(finalCash) - active!.expectedCash)}
                </p>
              )}
            </div>

            <div className="input-group mt-4">
              <label className="input-label">Notas de cierre (opcional)</label>
              <textarea className="input" rows={2} value={closeNotes} onChange={e => setCloseNotes(e.target.value)} placeholder="Observaciones del corte..." />
            </div>

            {diffWarning && (
              <div className="shift-diff-alert">
                <AlertTriangle size={18} />
                <div>
                  <p>{diffWarning.message}</p>
                  <p>Esperado: {fmt(diffWarning.expectedCash)} · Contado: {fmt(diffWarning.finalCash)}</p>
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => { setShowClose(false); setDiffWarning(null); }}>Cancelar</button>
              {diffWarning ? (
                <button className="btn btn-warning" style={{ flex: 2, justifyContent: 'center' }} onClick={() => handleClose(true)} disabled={closing}>
                  {closing ? <Loader size={16} className="spin" /> : 'Confirmar cierre con diferencia'}
                </button>
              ) : (
                <button className="btn btn-danger" style={{ flex: 2, justifyContent: 'center' }} onClick={() => handleClose(false)} disabled={closing || !finalCash}>
                  {closing ? <Loader size={16} className="spin" /> : <><Lock size={16} /> Cerrar turno</>}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal reporte detallado */}
      {showDetail && detail && (
        <div className="modal-overlay" onClick={() => setShowDetail(false)}>
          <div className="modal shift-report-modal" onClick={e => e.stopPropagation()}>
            <div className="flex-between mb-4">
              <h2 className="modal-title">Reporte de turno #{detail.shift?.id}</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowDetail(false)}><X size={18} /></button>
            </div>

            <div id="report-print-area">
              <div className="shift-report-meta">
                <p><strong>Cajero:</strong> {detail.shift?.user?.name ?? user?.name}</p>
                <p><strong>Apertura:</strong> {fmtDate(detail.shift?.createdAt)}</p>
                {detail.shift?.closedAt && <p><strong>Cierre:</strong> {fmtDate(detail.shift.closedAt)}</p>}
              </div>

              {detail.reconciliation && (
                <div className={`shift-reconcile-result ${detail.reconciliation.balanced ? 'balanced' : 'unbalanced'}`}>
                  {detail.reconciliation.balanced
                    ? <><CheckCircle size={20} /> Caja cuadrada</>
                    : <><AlertTriangle size={20} /> Diferencia: {fmt(detail.reconciliation.difference)}</>}
                  <div className="shift-breakdown mt-4">
                    <div className="shift-row"><span>Esperado</span><span>{fmt(detail.reconciliation.expected)}</span></div>
                    <div className="shift-row"><span>Contado</span><span>{fmt(detail.reconciliation.counted)}</span></div>
                  </div>
                </div>
              )}

              <h4 className="mt-4 mb-2">Ventas del turno ({detail.sales?.saleCount ?? 0})</h4>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>#</th><th>Método</th><th>Total</th><th>Hora</th></tr></thead>
                  <tbody>
                    {(detail.sales?.sales ?? []).map((s: any) => (
                      <tr key={s.id}>
                        <td>{s.id}</td>
                        <td>{s.paymentMethod === 'cash' ? 'Efectivo' : s.paymentMethod === 'card' ? 'Tarjeta' : 'Crédito'}</td>
                        <td>{fmt(Number(s.total))}</td>
                        <td>{fmtDate(s.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {(detail.transactions ?? []).length > 0 && (
                <>
                  <h4 className="mt-4 mb-2">Auditoría de movimientos</h4>
                  <div className="table-wrap">
                    <table>
                      <thead><tr><th>Tipo</th><th>Monto</th><th>Descripción</th><th>Hora</th></tr></thead>
                      <tbody>
                        {detail.transactions.map((t: any) => (
                          <tr key={t.id}>
                            <td>{t.type === 'entry' ? 'Entrada' : 'Retiro'}</td>
                            <td>{fmt(Number(t.amount))}</td>
                            <td>{t.description}</td>
                            <td>{fmtDate(t.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>

            <button className="btn btn-ghost mt-4" style={{ width: '100%', justifyContent: 'center' }} onClick={() => printReport(`Turno #${detail.shift?.id}`)}>
              <Printer size={16} /> Imprimir reporte
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

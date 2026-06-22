import api from '../api/axios';

export function buildDateParams(from: string, to: string, days?: number): string {
  if (from && to) return `from=${from}&to=${to}`;
  return `days=${days ?? 30}`;
}

export async function downloadCsv(type: string, from: string, to: string, days?: number, order?: string) {
  const params = buildDateParams(from, to, days);
  const extra  = order ? `&order=${order}` : '';
  const response = await api.get(`/reports/export?type=${type}&${params}${extra}`, {
    responseType: 'blob',
  });
  const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `reporte-${type}-${from || days + 'd'}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function printReport(title: string) {
  const area = document.getElementById('report-print-area');
  if (!area) return;

  const win = window.open('', '_blank');
  if (!win) return;

  win.document.write(`
    <!DOCTYPE html>
    <html><head>
      <title>${title}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
        h1 { font-size: 18px; margin-bottom: 4px; }
        p  { color: #555; font-size: 12px; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #f5f5f5; }
        @media print { body { padding: 0; } }
      </style>
    </head><body>
      <h1>${title}</h1>
      <p>Generado: ${new Date().toLocaleString('es-MX')}</p>
      ${area.innerHTML}
    </body></html>
  `);
  win.document.close();
  win.focus();
  setTimeout(() => { win.print(); win.close(); }, 300);
}

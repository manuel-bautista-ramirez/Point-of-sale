import { Op } from 'sequelize';

export interface DateRange {
  from: Date;
  to:   Date;
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

export function endOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
}

export function parseDateRange(query: Record<string, unknown>): DateRange {
  const fromStr = query['from'] as string | undefined;
  const toStr   = query['to']   as string | undefined;
  const days    = query['days'] ? Number(query['days']) : 30;

  const to = toStr ? endOfDay(new Date(toStr)) : endOfDay(new Date());

  if (fromStr) {
    return { from: startOfDay(new Date(fromStr)), to };
  }

  const from = new Date(to);
  from.setDate(from.getDate() - days);
  return { from: startOfDay(from), to };
}

export function saleDateWhere(range: DateRange) {
  return { createdAt: { [Op.between]: [range.from, range.to] } };
}

export function toCsv(rows: string[][]): string {
  return rows
    .map(row => row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
}

export function fmtDate(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toISOString().slice(0, 10);
}

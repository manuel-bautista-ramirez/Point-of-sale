import CashShift from '../models/CashShift';
import CashTransaction from '../models/CashTransaction';
import { Sale } from '../models/Sale';
import User from '../models/User';

export interface ShiftTotals {
  expectedCash: number;
  totalSales:   number;
  saleCount:    number;
}

export function calcExpectedCash(shift: CashShift): number {
  return parseFloat((
    Number(shift.initialCash)
    + Number(shift.cashSales)
    + Number(shift.cashEntries)
    - Number(shift.cashWithdrawals)
  ).toFixed(2));
}

export function calcDifference(expected: number, counted: number): number {
  return parseFloat((counted - expected).toFixed(2));
}

export async function getShiftSalesSummary(shiftId: number) {
  const sales = await Sale.findAll({
    where: { shift_id: shiftId },
    attributes: ['id', 'total', 'subtotal', 'discount', 'tax', 'paymentMethod', 'createdAt'],
    order: [['createdAt', 'ASC']],
  });

  const byMethod = { cash: 0, card: 0, credit: 0 };
  let totalDiscount = 0;

  for (const s of sales) {
    byMethod[s.paymentMethod as keyof typeof byMethod] += Number(s.total);
    totalDiscount += Number(s.discount ?? 0);
  }

  return {
    sales,
    saleCount:     sales.length,
    totalSales:    sales.reduce((a, s) => a + Number(s.total), 0),
    totalDiscount: parseFloat(totalDiscount.toFixed(2)),
    byMethod: {
      cash:   parseFloat(byMethod.cash.toFixed(2)),
      card:   parseFloat(byMethod.card.toFixed(2)),
      credit: parseFloat(byMethod.credit.toFixed(2)),
    },
  };
}

export async function buildShiftReport(shiftId: number) {
  const shift = await CashShift.findByPk(shiftId, {
    include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'role'] }],
  });
  if (!shift) return null;

  const transactions = await CashTransaction.findAll({
    where: { shift_id: shiftId },
    include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
    order: [['createdAt', 'ASC']],
  });

  const salesSummary = await getShiftSalesSummary(shiftId);
  const expectedCash = calcExpectedCash(shift);
  const finalCash    = shift.finalCash !== null ? Number(shift.finalCash) : null;
  const difference   = finalCash !== null
    ? calcDifference(expectedCash, finalCash)
    : null;

  return {
    shift,
    expectedCash,
    finalCash,
    difference,
    status: shift.closedAt ? 'closed' : 'open',
    reconciliation: finalCash !== null ? {
      expected:  expectedCash,
      counted:   finalCash,
      difference: difference!,
      balanced:  difference === 0,
      surplus:   difference! > 0,
      shortage:  difference! < 0,
    } : null,
    sales: salesSummary,
    transactions,
  };
}

export async function getActiveShiftSummary(userId: number) {
  const shift = await CashShift.findOne({
    where: { user_id: userId, closedAt: null },
    include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
  });
  if (!shift) return null;

  const salesSummary = await getShiftSalesSummary(shift.id!);
  const expectedCash = calcExpectedCash(shift);

  return {
    shift,
    expectedCash,
    ...salesSummary,
  };
}

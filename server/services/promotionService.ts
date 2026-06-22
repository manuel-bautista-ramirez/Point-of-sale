import { Op } from 'sequelize';
import Promotion from '../models/Promotion';

export interface CartLine {
  product_id:  number;
  category_id: number | null;
  quantity:    number;
  unit_price:  number;
}

export interface AppliedPromotion {
  id:     number;
  name:   string;
  amount: number;
  type:   string;
}

export interface DiscountResult {
  subtotal:            number;
  discount:            number;
  discountedSubtotal:  number;
  appliedPromotions:   AppliedPromotion[];
  promotion_id:        number | null;
  promoCode:           string | null;
}

function isActive(promo: Promotion): boolean {
  if (!promo.active) return false;
  const now = new Date();
  if (promo.startDate && new Date(promo.startDate) > now) return false;
  if (promo.endDate   && new Date(promo.endDate)   < now) return false;
  if (promo.maxUses && Number(promo.usedCount) >= promo.maxUses) return false;
  return true;
}

function calcDiscount(amount: number, promo: Promotion): number {
  const value = Number(promo.discountValue);
  if (promo.discountType === 'percent') {
    return parseFloat((amount * (value / 100)).toFixed(2));
  }
  return parseFloat(Math.min(value, amount).toFixed(2));
}

function appliesToLine(promo: Promotion, line: CartLine): boolean {
  switch (promo.type) {
    case 'product':
      return promo.product_id === line.product_id;
    case 'category':
      return promo.category_id !== null && promo.category_id === line.category_id;
    case 'volume':
      return promo.product_id === line.product_id
        && promo.minQuantity !== null
        && line.quantity >= promo.minQuantity;
    default:
      return false;
  }
}

async function loadActivePromotions(): Promise<Promotion[]> {
  const all = await Promotion.findAll({
    where: { active: true, type: { [Op.ne]: 'promo_code' } },
  });
  return all.filter(isActive);
}

export async function calculateDiscounts(
  items: CartLine[],
  promoCode?: string | null
): Promise<DiscountResult> {
  const subtotal = parseFloat(
    items.reduce((acc, i) => acc + i.unit_price * i.quantity, 0).toFixed(2)
  );

  if (items.length === 0) {
    return { subtotal: 0, discount: 0, discountedSubtotal: 0, appliedPromotions: [], promotion_id: null, promoCode: null };
  }

  // ── Código promocional (reemplaza descuentos automáticos) ──
  if (promoCode?.trim()) {
    const code = promoCode.trim().toUpperCase();
    const promo = await Promotion.findOne({
      where: { promoCode: code, type: 'promo_code', active: true },
    });

    if (!promo || !isActive(promo)) {
      throw new Error('Código promocional inválido o expirado');
    }

    const discount = calcDiscount(subtotal, promo);
    return {
      subtotal,
      discount,
      discountedSubtotal: parseFloat((subtotal - discount).toFixed(2)),
      appliedPromotions:  [{ id: promo.id!, name: promo.name, amount: discount, type: 'promo_code' }],
      promotion_id:       promo.id ?? null,
      promoCode:          code,
    };
  }

  // ── Descuentos automáticos por línea ──
  const promotions = await loadActivePromotions();
  const applied: AppliedPromotion[] = [];
  let totalDiscount = 0;

  for (const line of items) {
    const lineTotal = line.unit_price * line.quantity;
    const matching = promotions.filter(p => appliesToLine(p, line));

    if (matching.length === 0) continue;

    const best = matching.reduce((a, b) =>
      calcDiscount(lineTotal, a) >= calcDiscount(lineTotal, b) ? a : b
    );
    const amount = calcDiscount(lineTotal, best);
    if (amount <= 0) continue;

    totalDiscount += amount;
    const existing = applied.find(a => a.id === best.id);
    if (existing) {
      existing.amount = parseFloat((existing.amount + amount).toFixed(2));
    } else {
      applied.push({ id: best.id!, name: best.name, amount, type: best.type });
    }
  }

  totalDiscount = parseFloat(totalDiscount.toFixed(2));

  return {
    subtotal,
    discount:           totalDiscount,
    discountedSubtotal: parseFloat((subtotal - totalDiscount).toFixed(2)),
    appliedPromotions:  applied,
    promotion_id:       applied.length === 1 ? applied[0].id : null,
    promoCode:          null,
  };
}

export async function incrementPromotionUsage(promotionId: number | null): Promise<void> {
  if (!promotionId) return;
  const promo = await Promotion.findByPk(promotionId);
  if (promo) {
    await promo.update({ usedCount: Number(promo.usedCount) + 1 });
  }
}

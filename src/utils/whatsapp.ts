import { Business, PlanTier } from '../types';

export function cleanPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('52') && digits.length >= 12) return digits;
  if (digits.length === 10) return `52${digits}`;
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleaned = cleanPhoneNumber(phone);
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

export function buildBusinessWhatsAppMessage(business: Business, includePromo = true): string {
  if (includePromo && business.promotion && business.promotion.active) {
    return `Hola ${business.name}, vi su promoción "${business.promotion.title}" (${business.promotion.discountBadge}) en Huellitas Locales (${business.zone}). Me gustaría agendar o pedir información.`;
  }
  return `Hola ${business.name}, los encontré en Huellitas Locales (${business.zone}). Quisiera información sobre sus servicios de ${business.category.toLowerCase()}.`;
}

export function buildTelUrl(phone: string): string {
  return `tel:+${cleanPhoneNumber(phone)}`;
}

export const PLAN_PRICES_MXN: Record<PlanTier, number> = {
  Básico: 299,
  Destacado: 599,
  Pro: 999,
};

export const PLAN_WEIGHT: Record<PlanTier, number> = {
  Pro: 3,
  Destacado: 2,
  Básico: 1,
};

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  const months = [
    'ene', 'feb', 'mar', 'abr', 'may', 'jun',
    'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
  ];
  const monthIdx = Math.max(0, Math.min(11, Number(m) - 1));
  return `${Number(d)} ${months[monthIdx]} ${y}`;
}

import {
  AppBackupPayload,
  CatalogItem,
  CompanySettings,
  Language,
  RfqLineItem,
  RfqQuoteRecord,
} from '../types/store';

export const DEFAULT_ADMIN_PIN = '12345';

export function calculateLineTotal(unitPrice: number | null | undefined, quantity: number): number {
  const safeQty = Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
  if (unitPrice === null || unitPrice === undefined || !Number.isFinite(unitPrice) || unitPrice < 0) {
    return 0;
  }
  return Math.round(unitPrice * safeQty * 100) / 100;
}

export function calculateQuoteTotals(items: RfqLineItem[]): {
  subtotal: number;
  pricedCount: number;
  hasAnyPrice: boolean;
  allPriced: boolean;
} {
  let subtotal = 0;
  let pricedCount = 0;

  for (const item of items) {
    const hasPrice =
      item.unitPrice !== null &&
      item.unitPrice !== undefined &&
      Number.isFinite(item.unitPrice) &&
      item.unitPrice >= 0;
    if (hasPrice) {
      pricedCount += 1;
      subtotal += calculateLineTotal(item.unitPrice, item.quantity);
    }
  }

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    pricedCount,
    hasAnyPrice: pricedCount > 0,
    allPriced: items.length > 0 && pricedCount === items.length,
  };
}

export function formatQuoteRefNumber(existingCount: number, year = new Date().getFullYear()): string {
  const seq = Math.max(1, existingCount + 1);
  return `MRS-${year}-${String(seq).padStart(4, '0')}`;
}

export function reorderList<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function filterCatalogItems(
  items: CatalogItem[],
  mainCategoryId: string | 'all',
  query: string
): CatalogItem[] {
  const normalized = query.trim().toLowerCase();
  return [...items]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .filter((item) => {
      if (mainCategoryId !== 'all' && item.mainCategoryId !== mainCategoryId) {
        return false;
      }
      if (!normalized) return true;
      const haystack = [
        item.nameAr,
        item.nameEn,
        item.techTermEn,
        item.descriptionAr,
        item.descriptionEn,
        item.unitAr,
        item.unitEn,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });
}

export function formatMoneyAmount(
  amount: number | null | undefined,
  currency: string,
  lang: Language = 'ar'
): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return '—';
  }
  const formatted = new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${formatted} ${currency}`;
}

export function verifyAdminPin(input: string, storedPin: string | null): boolean {
  const effectivePin = storedPin && storedPin.trim().length > 0 ? storedPin.trim() : DEFAULT_ADMIN_PIN;
  return input.trim() === effectivePin;
}

export function validateBackupPayload(raw: unknown): raw is AppBackupPayload {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Record<string, unknown>;
  if (typeof candidate.version !== 'number') return false;
  if (!candidate.settings || typeof candidate.settings !== 'object') return false;
  if (!Array.isArray(candidate.mainCategories)) return false;
  if (!Array.isArray(candidate.items)) return false;
  if (!Array.isArray(candidate.quotes)) return false;

  const settings = candidate.settings as Record<string, unknown>;
  if (typeof settings.companyNameAr !== 'string' || typeof settings.companyNameEn !== 'string') {
    return false;
  }

  return true;
}

export function buildWhatsAppUrl(phone: string, message: string): string | null {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length < 8) return null;
  const intl = cleaned.startsWith('0') && cleaned.length === 11 ? `2${cleaned}` : cleaned;
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phone: string): string | null {
  const trimmed = phone.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 6) return null;
  return `tel:${hasPlus ? '+' : ''}${digits}`;
}

export function getEffectiveMobileNumbers(settings: CompanySettings): string[] {
  if (Array.isArray(settings.mobileNumbers)) {
    return settings.mobileNumbers.map((n) => n.trim()).filter(Boolean);
  }
  const legacy = (settings.phone || '').trim();
  const landline = (settings.landline || '').trim();
  return legacy && legacy !== landline ? [legacy] : [];
}

export function getEffectiveWhatsAppNumbers(settings: CompanySettings): string[] {
  if (Array.isArray(settings.whatsappNumbers)) {
    return settings.whatsappNumbers.map((n) => n.trim()).filter(Boolean);
  }
  return settings.whatsappNumber && settings.whatsappNumber.trim()
    ? [settings.whatsappNumber.trim()]
    : [];
}

export function buildQuoteWhatsAppMessage(
  quote: RfqQuoteRecord,
  settings: CompanySettings,
  lang: Language
): string {
  const isEn = lang === 'en';
  const lines = quote.items.map((item, idx) => {
    const pricePart =
      item.unitPrice !== null && Number.isFinite(item.unitPrice)
        ? ` — ${formatMoneyAmount(item.unitPrice, quote.currency, lang)}`
        : '';
    return `${idx + 1}. ${item.description} (${item.quantity} ${item.unit})${pricePart}`;
  });

  if (isEn) {
    return [
      `${settings.companyNameEn} — RFQ ${quote.refNumber}`,
      quote.customer.companyName ? `Company: ${quote.customer.companyName}` : '',
      quote.customer.contactName ? `Contact: ${quote.customer.contactName}` : '',
      '',
      'Requested Items:',
      ...lines,
      quote.subtotal > 0 ? `\nTotal: ${formatMoneyAmount(quote.subtotal, quote.currency, lang)}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `${settings.companyNameAr} — طلب عرض سعر رقم ${quote.refNumber}`,
    quote.customer.companyName ? `الشركة / الجهة: ${quote.customer.companyName}` : '',
    quote.customer.contactName ? `الاسم: ${quote.customer.contactName}` : '',
    '',
    'البنود المطلوبة:',
    ...lines,
    quote.subtotal > 0 ? `\nالإجمالي: ${formatMoneyAmount(quote.subtotal, quote.currency, lang)}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function formatArabicDate(isoString: string, lang: Language): string {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return isoString;
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return isoString;
  }
}

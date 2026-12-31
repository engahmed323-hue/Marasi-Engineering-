import {
  AnnouncementItem,
  CatalogItem,
  CompanySettings,
  CustomerInfo,
  MainCategory,
  RfqLineItem,
  RfqQuoteRecord,
} from '../types/store';
import type { AdminPinConfig } from './pinCrypto';
import {
  getEffectiveMobileNumbers,
  getEffectiveWhatsAppNumbers,
} from './rfqLogic';

export const ADMIN_OWNER_EMAIL = 'eng.ahmed323@gmail.com';
export const MAX_LOGO_IMAGE_CHARS = 160_000;
export const MAX_WATERMARK_IMAGE_CHARS = 220_000;
export const MAX_CATALOG_IMAGE_CHARS = 160_000;
export const MAX_ANNOUNCEMENT_IMAGE_CHARS = 160_000;
export const MAX_INTRO_AUDIO_CHARS = 440_000;

export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Number(value.toFixed(2))));
}

export function sanitizeAudioDataUrl(value: unknown, maxChars = MAX_INTRO_AUDIO_CHARS): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxChars) return '';
  if (!trimmed.startsWith('data:audio/')) return '';
  return trimmed;
}

export function isVerifiedOwnerEmail(email: string | null | undefined, verified: boolean): boolean {
  return Boolean(
    verified && email && email.trim().toLowerCase() === ADMIN_OWNER_EMAIL.toLowerCase()
  );
}

export function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function clampCloudId(value: string, fallbackPrefix: string): string {
  const cleaned = value.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned.length > 0 ? cleaned : `${fallbackPrefix}-${Date.now()}`;
}

export function sanitizeCloudImageField(value: unknown, maxChars: number): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxChars) return '';
  return trimmed;
}

export function sanitizeLineItemForCloud(
  item: RfqLineItem,
  forceNullPrice = false
): Record<string, unknown> {
  const safeQty =
    Number.isFinite(item.quantity) && item.quantity > 0 ? Math.min(item.quantity, 1_000_000) : 1;
  const payload: Record<string, unknown> = {
    id: clampCloudId(item.id, 'line'),
    isCustom: Boolean(item.isCustom),
    description: clampString(item.description, 400),
    unit: clampString(item.unit, 60),
    quantity: safeQty,
    unitPrice:
      forceNullPrice || item.unitPrice === null || !Number.isFinite(item.unitPrice)
        ? null
        : Math.max(0, Math.min(item.unitPrice, 99_999_999)),
  };
  if (item.itemId) payload.itemId = clampString(item.itemId, 128);
  if (item.techTermEn) payload.techTermEn = clampString(item.techTermEn, 200);
  if (item.notes) payload.notes = clampString(item.notes, 600);
  return payload;
}

export function sanitizeCustomerForCloud(customer: CustomerInfo): CustomerInfo {
  return {
    companyName: clampString(customer.companyName, 200),
    contactName: clampString(customer.contactName, 200),
    phone: clampString(customer.phone, 40),
    email: clampString(customer.email, 160),
    address: clampString(customer.address, 300),
    notes: clampString(customer.notes, 1500),
  };
}

export function buildClientQuoteCloudPayload(
  quote: RfqQuoteRecord,
  timestampValue: unknown
): Record<string, unknown> {
  return {
    id: clampCloudId(quote.id, 'q'),
    refNumber: clampString(quote.refNumber, 40) || `MRS-${new Date().getFullYear()}-0001`,
    createdAt: timestampValue,
    updatedAt: timestampValue,
    status: 'pending',
    source: 'client',
    customer: sanitizeCustomerForCloud(quote.customer),
    items: quote.items.slice(0, 50).map((it) => sanitizeLineItemForCloud(it, true)),
    preamble: clampString(quote.preamble, 2000),
    terms: clampString(quote.terms, 3000),
    currency: clampString(quote.currency, 24) || 'ج.م',
    subtotal: 0,
    lang: quote.lang === 'en' ? 'en' : 'ar',
  };
}

export function buildAdminQuoteCloudUpdatePayload(
  quote: RfqQuoteRecord,
  timestampValue: unknown
): Record<string, unknown> {
  return {
    refNumber: clampString(quote.refNumber, 40) || `MRS-${new Date().getFullYear()}-0001`,
    updatedAt: timestampValue,
    status: quote.status === 'priced' || quote.status === 'sent' ? quote.status : 'pending',
    customer: sanitizeCustomerForCloud(quote.customer),
    items: quote.items.slice(0, 50).map((it) => sanitizeLineItemForCloud(it, false)),
    preamble: clampString(quote.preamble, 2000),
    terms: clampString(quote.terms, 3000),
    currency: clampString(quote.currency, 24) || 'ج.م',
    subtotal:
      Number.isFinite(quote.subtotal) && quote.subtotal >= 0
        ? Math.min(quote.subtotal, 999_999_999)
        : 0,
    lang: quote.lang === 'en' ? 'en' : 'ar',
  };
}

export function buildPublicSettingsCloudPayload(
  settings: CompanySettings,
  timestampValue: unknown,
  media?: { logoImage?: string; watermarkImage?: string }
): Record<string, unknown> {
  const mobileNumbers = getEffectiveMobileNumbers(settings)
    .slice(0, 12)
    .map((n) => clampString(n, 40))
    .filter(Boolean);
  const whatsappNumbers = getEffectiveWhatsAppNumbers(settings)
    .slice(0, 12)
    .map((n) => clampString(n, 40))
    .filter(Boolean);

  const payload: Record<string, unknown> = {
    companyNameAr: clampString(settings.companyNameAr, 200) || 'مراسي للخدمات الهندسية والتوريدات',
    companyNameEn:
      clampString(settings.companyNameEn, 200) || 'Marasi Engineering Services & Supplies',
    addressAr: clampString(settings.addressAr, 300),
    addressEn: clampString(settings.addressEn, 300),
    taxRegNumber: clampString(settings.taxRegNumber, 80),
    phone: clampString(settings.phone, 40),
    landline: clampString(settings.landline ?? '', 40),
    mobileNumbers,
    whatsappNumbers,
    email: clampString(settings.email, 160),
    whatsappNumber: clampString(whatsappNumbers[0] ?? settings.whatsappNumber, 40),
    currencyAr: clampString(settings.currencyAr, 24),
    currencyEn: clampString(settings.currencyEn, 24),
    preambleAr: clampString(settings.preambleAr, 2000),
    preambleEn: clampString(settings.preambleEn, 2000),
    termsAr: clampString(settings.termsAr, 3000),
    termsEn: clampString(settings.termsEn, 3000),
    introEnabled: settings.introEnabled !== false,
    introMusicEnabled: settings.introMusicEnabled !== false,
    introVoiceEnabled: settings.introVoiceEnabled === true,
    introMusicVolume: clampNumber(settings.introMusicVolume, 0, 1, 1),
    introVoiceVolume: clampNumber(settings.introVoiceVolume, 0, 1, 0),
    introDurationSec: clampNumber(settings.introDurationSec, 2, 10, 6.5),
    introVoiceDelaySec: clampNumber(settings.introVoiceDelaySec, 0, 8, 0),
    updatedAt: timestampValue,
  };

  if (media?.logoImage !== undefined) {
    const safeLogo = sanitizeCloudImageField(media.logoImage, MAX_LOGO_IMAGE_CHARS);
    if (safeLogo) payload.logoImage = safeLogo;
  }
  if (media?.watermarkImage !== undefined) {
    const safeWm = sanitizeCloudImageField(media.watermarkImage, MAX_WATERMARK_IMAGE_CHARS);
    if (safeWm) payload.watermarkImage = safeWm;
  }

  return payload;
}

export function buildCatalogCategoryCloudPayload(
  category: MainCategory,
  sortOrder: number,
  timestampValue: unknown,
  safeImage: string
): Record<string, unknown> {
  const safeId = clampCloudId(category.id, 'cat');
  const safeSort = Math.max(0, Math.min(10_000, Number.isFinite(sortOrder) ? sortOrder : 1));
  return {
    id: safeId,
    nameAr: clampString(category.nameAr, 200) || 'قسم رئيسي',
    nameEn: clampString(category.nameEn, 200),
    descriptionAr: clampString(category.descriptionAr, 1000),
    descriptionEn: clampString(category.descriptionEn, 1000),
    image: sanitizeCloudImageField(safeImage, MAX_CATALOG_IMAGE_CHARS),
    sortOrder: safeSort,
    updatedAt: timestampValue,
  };
}

export function buildCatalogItemCloudPayload(
  item: CatalogItem,
  sortOrder: number,
  timestampValue: unknown,
  safeImage: string
): Record<string, unknown> {
  const safeId = clampCloudId(item.id, 'item');
  const safeCatId = clampCloudId(item.mainCategoryId, 'cat');
  const safeSort = Math.max(0, Math.min(10_000, Number.isFinite(sortOrder) ? sortOrder : 1));
  const payload: Record<string, unknown> = {
    id: safeId,
    mainCategoryId: safeCatId,
    nameAr: clampString(item.nameAr, 300) || 'بند جديد',
    nameEn: clampString(item.nameEn, 300),
    techTermEn: clampString(item.techTermEn, 200),
    descriptionAr: clampString(item.descriptionAr, 1500),
    descriptionEn: clampString(item.descriptionEn, 1500),
    unitAr: clampString(item.unitAr, 60),
    unitEn: clampString(item.unitEn, 60),
    image: sanitizeCloudImageField(safeImage, MAX_CATALOG_IMAGE_CHARS),
    sortOrder: safeSort,
    updatedAt: timestampValue,
  };
  if (item.notesAr) payload.notesAr = clampString(item.notesAr, 600);
  if (item.notesEn) payload.notesEn = clampString(item.notesEn, 600);
  return payload;
}

export function buildAnnouncementCloudPayload(
  announcement: AnnouncementItem,
  sortOrder: number,
  timestampValue: unknown,
  safeImage?: string
): Record<string, unknown> {
  const safeId = clampCloudId(announcement.id, 'news');
  const safeSort = Math.max(0, Math.min(10_000, Number.isFinite(sortOrder) ? sortOrder : 1));
  const safeCategory =
    announcement.category === 'offer' ||
    announcement.category === 'greeting' ||
    announcement.category === 'new_item'
      ? announcement.category
      : 'news';
  const payload: Record<string, unknown> = {
    id: safeId,
    titleAr: clampString(announcement.titleAr, 200) || 'إعلان جديد',
    titleEn: clampString(announcement.titleEn, 200),
    bodyAr: clampString(announcement.bodyAr, 2000),
    bodyEn: clampString(announcement.bodyEn, 2000),
    category: safeCategory,
    publishedAt:
      clampString(announcement.publishedAt, 40) || new Date().toISOString().slice(0, 10),
    active: Boolean(announcement.active),
    sortOrder: safeSort,
    updatedAt: timestampValue,
  };
  const resolvedImage = sanitizeCloudImageField(
    safeImage !== undefined ? safeImage : announcement.image,
    MAX_ANNOUNCEMENT_IMAGE_CHARS
  );
  if (resolvedImage) {
    payload.image = resolvedImage;
  } else {
    payload.image = '';
  }
  return payload;
}

export function buildAdminPinCloudPayload(
  config: AdminPinConfig,
  timestampValue: unknown
): Record<string, unknown> {
  return {
    pinHash: config.pinHash.trim().toLowerCase(),
    pinSalt: config.pinSalt.trim().toLowerCase(),
    iterations: Math.max(10_000, Math.min(300_000, Math.trunc(config.iterations))),
    updatedAt: timestampValue,
  };
}

export function buildIntroAudioCloudPayload(
  audio: { musicDataUrl?: string; voiceDataUrl?: string },
  timestampValue: unknown
): Record<string, unknown> {
  return {
    musicDataUrl: sanitizeAudioDataUrl(audio.musicDataUrl),
    voiceDataUrl: sanitizeAudioDataUrl(audio.voiceDataUrl),
    updatedAt: timestampValue,
  };
}

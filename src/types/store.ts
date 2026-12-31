export type Language = 'ar' | 'en';

export interface MainCategory {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  image: string;
  sortOrder: number;
}

export interface CatalogItem {
  id: string;
  mainCategoryId: string;
  nameAr: string;
  nameEn: string;
  techTermEn: string;
  descriptionAr: string;
  descriptionEn: string;
  unitAr: string;
  unitEn: string;
  image: string;
  sortOrder: number;
  notesAr?: string;
  notesEn?: string;
}

export interface CompanySettings {
  companyNameAr: string;
  companyNameEn: string;
  addressAr: string;
  addressEn: string;
  taxRegNumber: string;
  phone: string;
  landline?: string;
  mobileNumbers?: string[];
  whatsappNumbers?: string[];
  email: string;
  whatsappNumber: string;
  currencyAr: string;
  currencyEn: string;
  logoImage: string;
  watermarkImage: string;
  preambleAr: string;
  preambleEn: string;
  termsAr: string;
  termsEn: string;
  introEnabled?: boolean;
  introMusicEnabled?: boolean;
  introVoiceEnabled?: boolean;
  introMusicVolume?: number;
  introVoiceVolume?: number;
  introDurationSec?: number;
  introVoiceDelaySec?: number;
}

export interface IntroAudioConfig {
  musicDataUrl: string;
  voiceDataUrl: string;
}

export interface RfqLineItem {
  id: string;
  itemId?: string;
  isCustom: boolean;
  description: string;
  techTermEn?: string;
  unit: string;
  quantity: number;
  unitPrice: number | null;
  image?: string;
  notes?: string;
}

export interface CustomerInfo {
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
}

export type QuoteStatus = 'pending' | 'priced' | 'sent';

export interface RfqQuoteRecord {
  id: string;
  refNumber: string;
  createdAt: string;
  status: QuoteStatus;
  source: 'client' | 'admin';
  customer: CustomerInfo;
  items: RfqLineItem[];
  preamble: string;
  terms: string;
  currency: string;
  subtotal: number;
  lang: Language;
}

export type AnnouncementCategory = 'news' | 'offer' | 'greeting' | 'new_item';

export interface AnnouncementItem {
  id: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  category: AnnouncementCategory;
  publishedAt: string;
  active: boolean;
  sortOrder: number;
  image?: string;
}

export interface AppBackupPayload {
  version: number;
  exportedAt: string;
  settings: CompanySettings;
  mainCategories: MainCategory[];
  items: CatalogItem[];
  quotes: RfqQuoteRecord[];
  announcements?: AnnouncementItem[];
}

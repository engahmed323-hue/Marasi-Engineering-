import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AnnouncementCategory,
  AnnouncementItem,
  CatalogItem,
  CompanySettings,
  IntroAudioConfig,
  MainCategory,
  RfqLineItem,
  RfqQuoteRecord,
} from '../types/store';
import {
  buildAdminPinCloudPayload,
  buildAdminQuoteCloudUpdatePayload,
  buildAnnouncementCloudPayload,
  buildCatalogCategoryCloudPayload,
  buildCatalogItemCloudPayload,
  buildClientQuoteCloudPayload,
  buildIntroAudioCloudPayload,
  buildPublicSettingsCloudPayload,
  clampCloudId,
  clampNumber,
  isVerifiedOwnerEmail,
  MAX_ANNOUNCEMENT_IMAGE_CHARS,
  MAX_CATALOG_IMAGE_CHARS,
  MAX_LOGO_IMAGE_CHARS,
  MAX_WATERMARK_IMAGE_CHARS,
  sanitizeAudioDataUrl,
} from './firestorePayloads';
import { compressDataUrlForCloud } from './imageUpload';
import { AdminPinConfig, isValidPinConfig } from './pinCrypto';

export { isVerifiedOwnerEmail };

export const QUOTES_COLLECTION = 'rfq_quotes';
export const SETTINGS_COLLECTION = 'site_settings';
export const SETTINGS_DOC_ID = 'company';
export const ADMIN_PIN_DOC_ID = 'admin_pin';
export const INTRO_AUDIO_DOC_ID = 'intro_audio';
export const CATEGORIES_COLLECTION = 'catalog_categories';
export const ITEMS_COLLECTION = 'catalog_items';
export const ANNOUNCEMENTS_COLLECTION = 'announcements';

export async function checkIsCloudAdmin(
  uid: string,
  email: string | null | undefined,
  verified: boolean
): Promise<boolean> {
  if (isVerifiedOwnerEmail(email, verified)) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

function toIsoDate(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return new Date().toISOString();
}

function mapDocToQuote(id: string, raw: Record<string, unknown>): RfqQuoteRecord {
  const rawCustomer = (
    raw.customer && typeof raw.customer === 'object' ? raw.customer : {}
  ) as Record<string, unknown>;
  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const items: RfqLineItem[] = rawItems.map((entry, idx) => {
    const it = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
    return {
      id: typeof it.id === 'string' ? it.id : `line-${idx + 1}`,
      itemId: typeof it.itemId === 'string' ? it.itemId : undefined,
      isCustom: Boolean(it.isCustom),
      description: typeof it.description === 'string' ? it.description : '',
      techTermEn: typeof it.techTermEn === 'string' ? it.techTermEn : undefined,
      unit: typeof it.unit === 'string' ? it.unit : '',
      quantity: typeof it.quantity === 'number' && Number.isFinite(it.quantity) ? it.quantity : 1,
      unitPrice:
        typeof it.unitPrice === 'number' && Number.isFinite(it.unitPrice) ? it.unitPrice : null,
      notes: typeof it.notes === 'string' ? it.notes : undefined,
    };
  });

  const status = raw.status === 'priced' || raw.status === 'sent' ? raw.status : 'pending';
  const source = raw.source === 'admin' ? 'admin' : 'client';
  const lang = raw.lang === 'en' ? 'en' : 'ar';

  return {
    id: typeof raw.id === 'string' ? raw.id : id,
    refNumber: typeof raw.refNumber === 'string' ? raw.refNumber : id,
    createdAt: toIsoDate(raw.createdAt),
    status,
    source,
    customer: {
      companyName: typeof rawCustomer.companyName === 'string' ? rawCustomer.companyName : '',
      contactName: typeof rawCustomer.contactName === 'string' ? rawCustomer.contactName : '',
      phone: typeof rawCustomer.phone === 'string' ? rawCustomer.phone : '',
      email: typeof rawCustomer.email === 'string' ? rawCustomer.email : '',
      address: typeof rawCustomer.address === 'string' ? rawCustomer.address : '',
      notes: typeof rawCustomer.notes === 'string' ? rawCustomer.notes : '',
    },
    items,
    preamble: typeof raw.preamble === 'string' ? raw.preamble : '',
    terms: typeof raw.terms === 'string' ? raw.terms : '',
    currency: typeof raw.currency === 'string' ? raw.currency : 'ج.م',
    subtotal: typeof raw.subtotal === 'number' && Number.isFinite(raw.subtotal) ? raw.subtotal : 0,
    lang,
  };
}

export async function submitClientQuoteToCloud(quote: RfqQuoteRecord): Promise<void> {
  const safeId = clampCloudId(quote.id, 'q');
  const path = `${QUOTES_COLLECTION}/${safeId}`;
  try {
    await setDoc(
      doc(db, QUOTES_COLLECTION, safeId),
      buildClientQuoteCloudPayload(quote, serverTimestamp())
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createAdminQuoteInCloud(quote: RfqQuoteRecord): Promise<void> {
  const safeId = clampCloudId(quote.id, 'q');
  const path = `${QUOTES_COLLECTION}/${safeId}`;
  const ts = serverTimestamp();
  try {
    await setDoc(doc(db, QUOTES_COLLECTION, safeId), {
      id: safeId,
      createdAt: ts,
      source: quote.source === 'client' ? 'client' : 'admin',
      ...buildAdminQuoteCloudUpdatePayload(quote, ts),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdminQuoteInCloud(quote: RfqQuoteRecord): Promise<void> {
  const safeId = clampCloudId(quote.id, 'q');
  const path = `${QUOTES_COLLECTION}/${safeId}`;
  const ts = serverTimestamp();
  try {
    const ref = doc(db, QUOTES_COLLECTION, safeId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        id: safeId,
        createdAt: ts,
        source: quote.source === 'client' ? 'client' : 'admin',
        ...buildAdminQuoteCloudUpdatePayload(quote, ts),
      });
      return;
    }
    await updateDoc(ref, buildAdminQuoteCloudUpdatePayload(quote, ts));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdminQuoteInCloud(quoteId: string): Promise<void> {
  const safeId = clampCloudId(quoteId, 'q');
  const path = `${QUOTES_COLLECTION}/${safeId}`;
  try {
    await deleteDoc(doc(db, QUOTES_COLLECTION, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToAdminQuotes(
  onQuotes: (quotes: RfqQuoteRecord[]) => void,
  onError?: (error: unknown) => void
): () => void {
  const liveQuery = query(
    collection(db, QUOTES_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  return onSnapshot(
    liveQuery,
    (snapshot) => {
      const records = snapshot.docs.map((d) =>
        mapDocToQuote(d.id, d.data() as Record<string, unknown>)
      );
      onQuotes(records);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, QUOTES_COLLECTION);
      } catch {
        // Error already logged in structured JSON format by handleFirestoreError
      }
    }
  );
}

function isBrittleBundledAssetUrl(src: string): boolean {
  if (!src) return false;
  if (src.startsWith('./assets/')) return true;
  if (src.includes('/assets/hero_industrial_watermark_')) return true;
  if (src.includes('/assets/cat_engineering_services_')) return true;
  if (src.includes('/assets/cat_industrial_supplies_')) return true;
  if (src.includes('/assets/service_heat_exchanger_')) return true;
  if (src.includes('/assets/service_babbitt_bearing_')) return true;
  return false;
}

function isPublishableImageUrl(src: string): boolean {
  if (!src || isBrittleBundledAssetUrl(src)) return false;
  if (src.startsWith('data:image/')) return true;
  if (src.startsWith('https://') || src.startsWith('http://')) return true;
  if (src.startsWith('./')) return true;
  return false;
}

export async function loadPublicSiteSettings(): Promise<Partial<CompanySettings> | null> {
  const path = `${SETTINGS_COLLECTION}/${SETTINGS_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID));
    if (!snap.exists()) return null;
    const raw = snap.data() as Record<string, unknown>;
    const patch: Partial<CompanySettings> = {};
    const stringFields: (keyof CompanySettings)[] = [
      'companyNameAr',
      'companyNameEn',
      'addressAr',
      'addressEn',
      'taxRegNumber',
      'phone',
      'landline',
      'email',
      'whatsappNumber',
      'currencyAr',
      'currencyEn',
      'preambleAr',
      'preambleEn',
      'termsAr',
      'termsEn',
      'logoImage',
      'watermarkImage',
    ];
    for (const key of stringFields) {
      const value = raw[key];
      if (typeof value !== 'string') continue;
      if (key === 'logoImage' || key === 'watermarkImage') {
        if (value.length > 0 && !isBrittleBundledAssetUrl(value)) {
          (patch as Record<string, unknown>)[key] = value;
        }
        continue;
      }
      (patch as Record<string, unknown>)[key] = value;
    }
    if (Array.isArray(raw.mobileNumbers)) {
      patch.mobileNumbers = raw.mobileNumbers.filter((v): v is string => typeof v === 'string');
    }
    if (Array.isArray(raw.whatsappNumbers)) {
      patch.whatsappNumbers = raw.whatsappNumbers.filter((v): v is string => typeof v === 'string');
    }
    if (typeof raw.introEnabled === 'boolean') patch.introEnabled = raw.introEnabled;
    if (typeof raw.introMusicEnabled === 'boolean') {
      patch.introMusicEnabled = raw.introMusicEnabled;
    }
    if (typeof raw.introVoiceEnabled === 'boolean') {
      patch.introVoiceEnabled = raw.introVoiceEnabled;
    }
    if (typeof raw.introMusicVolume === 'number') {
      patch.introMusicVolume = clampNumber(raw.introMusicVolume, 0, 1, 0.85);
    }
    if (typeof raw.introVoiceVolume === 'number') {
      patch.introVoiceVolume = clampNumber(raw.introVoiceVolume, 0, 1, 1);
    }
    if (typeof raw.introDurationSec === 'number') {
      patch.introDurationSec = clampNumber(raw.introDurationSec, 2, 10, 5.5);
    }
    if (typeof raw.introVoiceDelaySec === 'number') {
      patch.introVoiceDelaySec = clampNumber(raw.introVoiceDelaySec, 0, 8, 1.5);
    }
    return patch;
  } catch (error) {
    console.warn('Could not load published site settings:', path, error);
    return null;
  }
}

export async function savePublicSiteSettings(settings: CompanySettings): Promise<void> {
  const path = `${SETTINGS_COLLECTION}/${SETTINGS_DOC_ID}`;
  try {
    const media: { logoImage?: string; watermarkImage?: string } = {};
    if (isPublishableImageUrl(settings.logoImage)) {
      media.logoImage = await compressDataUrlForCloud(
        settings.logoImage,
        512,
        MAX_LOGO_IMAGE_CHARS
      );
    }
    if (isPublishableImageUrl(settings.watermarkImage)) {
      media.watermarkImage = await compressDataUrlForCloud(
        settings.watermarkImage,
        960,
        MAX_WATERMARK_IMAGE_CHARS
      );
    }

    await setDoc(
      doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID),
      buildPublicSettingsCloudPayload(settings, serverTimestamp(), media)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadPublicCatalog(): Promise<{
  categories: MainCategory[];
  items: CatalogItem[];
} | null> {
  try {
    const [catSnap, itemSnap] = await Promise.all([
      getDocs(query(collection(db, CATEGORIES_COLLECTION), orderBy('sortOrder', 'asc'), limit(50))),
      getDocs(query(collection(db, ITEMS_COLLECTION), orderBy('sortOrder', 'asc'), limit(200))),
    ]);

    const categories: MainCategory[] = catSnap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      return {
        id: typeof raw.id === 'string' ? raw.id : d.id,
        nameAr: typeof raw.nameAr === 'string' ? raw.nameAr : '',
        nameEn: typeof raw.nameEn === 'string' ? raw.nameEn : '',
        descriptionAr: typeof raw.descriptionAr === 'string' ? raw.descriptionAr : '',
        descriptionEn: typeof raw.descriptionEn === 'string' ? raw.descriptionEn : '',
        image: typeof raw.image === 'string' ? raw.image : '',
        sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : 1,
      };
    });

    const items: CatalogItem[] = itemSnap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      return {
        id: typeof raw.id === 'string' ? raw.id : d.id,
        mainCategoryId: typeof raw.mainCategoryId === 'string' ? raw.mainCategoryId : '',
        nameAr: typeof raw.nameAr === 'string' ? raw.nameAr : '',
        nameEn: typeof raw.nameEn === 'string' ? raw.nameEn : '',
        techTermEn: typeof raw.techTermEn === 'string' ? raw.techTermEn : '',
        descriptionAr: typeof raw.descriptionAr === 'string' ? raw.descriptionAr : '',
        descriptionEn: typeof raw.descriptionEn === 'string' ? raw.descriptionEn : '',
        unitAr: typeof raw.unitAr === 'string' ? raw.unitAr : '',
        unitEn: typeof raw.unitEn === 'string' ? raw.unitEn : '',
        image: typeof raw.image === 'string' ? raw.image : '',
        sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : 1,
        notesAr: typeof raw.notesAr === 'string' ? raw.notesAr : undefined,
        notesEn: typeof raw.notesEn === 'string' ? raw.notesEn : undefined,
      };
    });

    if (categories.length === 0 && items.length === 0) {
      return null;
    }

    return { categories, items };
  } catch (error) {
    console.warn('Could not load published catalog:', error);
    return null;
  }
}

export async function publishPublicCatalog(
  categories: MainCategory[],
  items: CatalogItem[]
): Promise<void> {
  try {
    const [existingCatsSnap, existingItemsSnap] = await Promise.all([
      getDocs(query(collection(db, CATEGORIES_COLLECTION), limit(100))),
      getDocs(query(collection(db, ITEMS_COLLECTION), limit(300))),
    ]);

    const nextCatIds = new Set(categories.map((c) => clampCloudId(c.id, 'cat')));
    const nextItemIds = new Set(items.map((it) => clampCloudId(it.id, 'item')));
    const ts = serverTimestamp();

    const batch = writeBatch(db);

    for (let i = 0; i < categories.length; i++) {
      const cat = categories[i];
      const safeId = clampCloudId(cat.id, 'cat');
      const safeImage = isPublishableImageUrl(cat.image)
        ? await compressDataUrlForCloud(cat.image, 640, MAX_CATALOG_IMAGE_CHARS)
        : '';
      batch.set(
        doc(db, CATEGORIES_COLLECTION, safeId),
        buildCatalogCategoryCloudPayload(cat, i + 1, ts, safeImage)
      );
    }

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const safeId = clampCloudId(item.id, 'item');
      const safeImage = isPublishableImageUrl(item.image)
        ? await compressDataUrlForCloud(item.image, 640, MAX_CATALOG_IMAGE_CHARS)
        : '';
      batch.set(
        doc(db, ITEMS_COLLECTION, safeId),
        buildCatalogItemCloudPayload(item, i + 1, ts, safeImage)
      );
    }

    for (const d of existingCatsSnap.docs) {
      if (!nextCatIds.has(d.id)) {
        batch.delete(doc(db, CATEGORIES_COLLECTION, d.id));
      }
    }

    for (const d of existingItemsSnap.docs) {
      if (!nextItemIds.has(d.id)) {
        batch.delete(doc(db, ITEMS_COLLECTION, d.id));
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${CATEGORIES_COLLECTION}/${ITEMS_COLLECTION}`);
  }
}

export async function loadAdminPinConfig(): Promise<AdminPinConfig | null> {
  const path = `${SETTINGS_COLLECTION}/${ADMIN_PIN_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SETTINGS_COLLECTION, ADMIN_PIN_DOC_ID));
    if (!snap.exists()) return null;
    const raw = snap.data() as Record<string, unknown>;
    const candidate = {
      pinHash: raw.pinHash,
      pinSalt: raw.pinSalt,
      iterations: raw.iterations,
    };
    return isValidPinConfig(candidate) ? candidate : null;
  } catch (error) {
    console.warn('Could not load admin PIN verifier:', path, error);
    return null;
  }
}

export async function publishAdminPinConfig(config: AdminPinConfig): Promise<void> {
  const path = `${SETTINGS_COLLECTION}/${ADMIN_PIN_DOC_ID}`;
  try {
    await setDoc(
      doc(db, SETTINGS_COLLECTION, ADMIN_PIN_DOC_ID),
      buildAdminPinCloudPayload(config, serverTimestamp())
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadIntroAudioConfig(): Promise<IntroAudioConfig | null> {
  const path = `${SETTINGS_COLLECTION}/${INTRO_AUDIO_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SETTINGS_COLLECTION, INTRO_AUDIO_DOC_ID));
    if (!snap.exists()) return null;
    const raw = snap.data() as Record<string, unknown>;
    return {
      musicDataUrl: sanitizeAudioDataUrl(raw.musicDataUrl),
      voiceDataUrl: sanitizeAudioDataUrl(raw.voiceDataUrl),
    };
  } catch (error) {
    console.warn('Could not load custom intro audio:', path, error);
    return null;
  }
}

export async function publishIntroAudioConfig(config: IntroAudioConfig): Promise<void> {
  const path = `${SETTINGS_COLLECTION}/${INTRO_AUDIO_DOC_ID}`;
  try {
    await setDoc(
      doc(db, SETTINGS_COLLECTION, INTRO_AUDIO_DOC_ID),
      buildIntroAudioCloudPayload(config, serverTimestamp())
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadPublicAnnouncements(): Promise<AnnouncementItem[] | null> {
  try {
    const snap = await getDocs(
      query(collection(db, ANNOUNCEMENTS_COLLECTION), orderBy('sortOrder', 'asc'), limit(60))
    );
    if (snap.empty) return [];
    return snap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      const category: AnnouncementCategory =
        raw.category === 'offer' || raw.category === 'greeting' || raw.category === 'new_item'
          ? raw.category
          : 'news';
      return {
        id: typeof raw.id === 'string' ? raw.id : d.id,
        titleAr: typeof raw.titleAr === 'string' ? raw.titleAr : '',
        titleEn: typeof raw.titleEn === 'string' ? raw.titleEn : '',
        bodyAr: typeof raw.bodyAr === 'string' ? raw.bodyAr : '',
        bodyEn: typeof raw.bodyEn === 'string' ? raw.bodyEn : '',
        category,
        publishedAt: typeof raw.publishedAt === 'string' ? raw.publishedAt : '',
        active: typeof raw.active === 'boolean' ? raw.active : true,
        sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : 1,
        image:
          typeof raw.image === 'string' && raw.image.length > 0 && !isBrittleBundledAssetUrl(raw.image)
            ? raw.image
            : undefined,
      };
    });
  } catch (error) {
    console.warn('Could not load published announcements:', error);
    return null;
  }
}

export async function publishPublicAnnouncements(
  announcements: AnnouncementItem[]
): Promise<void> {
  try {
    const existingSnap = await getDocs(
      query(collection(db, ANNOUNCEMENTS_COLLECTION), limit(100))
    );
    const nextIds = new Set(announcements.map((a) => clampCloudId(a.id, 'news')));
    const ts = serverTimestamp();
    const batch = writeBatch(db);

    for (let i = 0; i < announcements.length; i++) {
      const item = announcements[i];
      const safeId = clampCloudId(item.id, 'news');
      const safeImage =
        item.image && isPublishableImageUrl(item.image)
          ? await compressDataUrlForCloud(item.image, 760, MAX_ANNOUNCEMENT_IMAGE_CHARS)
          : '';
      batch.set(
        doc(db, ANNOUNCEMENTS_COLLECTION, safeId),
        buildAnnouncementCloudPayload(item, i + 1, ts, safeImage)
      );
    }

    for (const d of existingSnap.docs) {
      if (!nextIds.has(d.id)) {
        batch.delete(doc(db, ANNOUNCEMENTS_COLLECTION, d.id));
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, ANNOUNCEMENTS_COLLECTION);
  }
}

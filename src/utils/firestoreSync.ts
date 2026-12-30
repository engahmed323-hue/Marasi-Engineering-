import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { CompanySettings, RfqLineItem, RfqQuoteRecord } from '../types/store';
import {
  buildAdminQuoteCloudUpdatePayload,
  buildClientQuoteCloudPayload,
  buildPublicSettingsCloudPayload,
  clampCloudId,
  isVerifiedOwnerEmail,
} from './firestorePayloads';

export { isVerifiedOwnerEmail };

export const QUOTES_COLLECTION = 'rfq_quotes';
export const SETTINGS_COLLECTION = 'site_settings';
export const SETTINGS_DOC_ID = 'company';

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
    ];
    for (const key of stringFields) {
      if (typeof raw[key] === 'string') {
        (patch as Record<string, unknown>)[key] = raw[key];
      }
    }
    if (Array.isArray(raw.mobileNumbers)) {
      patch.mobileNumbers = raw.mobileNumbers.filter((v): v is string => typeof v === 'string');
    }
    if (Array.isArray(raw.whatsappNumbers)) {
      patch.whatsappNumbers = raw.whatsappNumbers.filter((v): v is string => typeof v === 'string');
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
    await setDoc(
      doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID),
      buildPublicSettingsCloudPayload(settings, serverTimestamp())
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

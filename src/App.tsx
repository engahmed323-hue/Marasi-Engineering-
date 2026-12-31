import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { AdminAuthModal } from './components/AdminAuthModal';
import { AdminDrawer } from './components/AdminDrawer';
import { AnnouncementsSection } from './components/AnnouncementsSection';
import { CatalogSection } from './components/CatalogSection';
import { CustomItemModal } from './components/CustomItemModal';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { ItemDetailModal } from './components/ItemDetailModal';
import { MarasiIntroSplash } from './components/MarasiIntroSplash';
import { NewsTicker } from './components/NewsTicker';
import { QuotationPdfModal } from './components/QuotationPdfModal';
import { RfqDrawer } from './components/RfqDrawer';
import { ActivePage, SidebarNav } from './components/SidebarNav';
import { StorySection } from './components/StorySection';
import {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_CATALOG_ITEMS,
  DEFAULT_MAIN_CATEGORIES,
  DEFAULT_SETTINGS,
} from './data/marasiData';
import { ADMIN_OWNER_EMAIL, auth, googleProvider } from './firebase';
import {
  AnnouncementItem,
  AppBackupPayload,
  CatalogItem,
  CompanySettings,
  CustomerInfo,
  IntroAudioConfig,
  Language,
  MainCategory,
  RfqLineItem,
  RfqQuoteRecord,
} from './types/store';
import {
  checkIsCloudAdmin,
  createAdminQuoteInCloud,
  deleteAdminQuoteInCloud,
  loadAdminPinConfig,
  loadIntroAudioConfig,
  loadPublicAnnouncements,
  loadPublicCatalog,
  loadPublicSiteSettings,
  publishAdminPinConfig,
  publishIntroAudioConfig,
  publishPublicAnnouncements,
  publishPublicCatalog,
  savePublicSiteSettings,
  submitClientQuoteToCloud,
  subscribeToAdminQuotes,
  updateAdminQuoteInCloud,
} from './utils/firestoreSync';
import {
  AdminPinConfig,
  createAdminPinConfig,
  isValidPinConfig,
  verifyPinAgainstConfig,
} from './utils/pinCrypto';
import {
  DEFAULT_ADMIN_PIN,
  formatQuoteRefNumber,
  validateBackupPayload,
  verifyAdminPin,
} from './utils/rfqLogic';

const STORAGE_KEYS = {
  lang: 'marasi_lang_v1',
  settings: 'marasi_settings_v1',
  categories: 'marasi_categories_v1',
  items: 'marasi_items_v1',
  announcements: 'marasi_announcements_v1',
  rfqCart: 'marasi_rfq_cart_v1',
  quotes: 'marasi_quotes_v1',
  adminPin: 'marasi_admin_pin_v1',
  adminPinConfig: 'marasi_admin_pin_hash_v1',
  introAudio: 'marasi_intro_audio_v1',
  theme: 'marasi_theme_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly inside restricted WebViews
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.lang) === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });
  const isEn = lang === 'en';
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === 'dark';
    } catch {
      return false;
    }
  });

  const [settings, setSettings] = useState<CompanySettings>(() => {
    const saved = readStorage<unknown>(STORAGE_KEYS.settings, {});
    const safeSaved =
      saved && typeof saved === 'object' && !Array.isArray(saved)
        ? (saved as Partial<CompanySettings>)
        : {};
    const merged = { ...DEFAULT_SETTINGS, ...safeSaved };
    if (merged.logoImage && merged.logoImage.includes('marasi_logo_icon_')) {
      merged.logoImage = './icon.jpg';
    }
    if (merged.watermarkImage && merged.watermarkImage.includes('/assets/hero_industrial_watermark_')) {
      merged.watermarkImage = DEFAULT_SETTINGS.watermarkImage;
    }
    return merged;
  });

  const [introAudio, setIntroAudio] = useState<IntroAudioConfig>(() => {
    const saved = readStorage<unknown>(STORAGE_KEYS.introAudio, null);
    if (saved && typeof saved === 'object') {
      const obj = saved as Record<string, unknown>;
      return {
        musicDataUrl: typeof obj.musicDataUrl === 'string' ? obj.musicDataUrl : '',
        voiceDataUrl: typeof obj.voiceDataUrl === 'string' ? obj.voiceDataUrl : '',
      };
    }
    return { musicDataUrl: '', voiceDataUrl: '' };
  });

  const [mainCategories, setMainCategories] = useState<MainCategory[]>(() => {
    const saved = readStorage<unknown>(STORAGE_KEYS.categories, DEFAULT_MAIN_CATEGORIES);
    return Array.isArray(saved) && saved.length > 0
      ? (saved as MainCategory[])
      : DEFAULT_MAIN_CATEGORIES;
  });

  const [items, setItems] = useState<CatalogItem[]>(() => {
    const saved = readStorage<unknown>(STORAGE_KEYS.items, DEFAULT_CATALOG_ITEMS);
    return Array.isArray(saved) && saved.length > 0
      ? (saved as CatalogItem[])
      : DEFAULT_CATALOG_ITEMS;
  });

  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(() => {
    const saved = readStorage<unknown>(STORAGE_KEYS.announcements, DEFAULT_ANNOUNCEMENTS);
    return Array.isArray(saved) ? (saved as AnnouncementItem[]) : DEFAULT_ANNOUNCEMENTS;
  });

  const [rfqCart, setRfqCart] = useState<RfqLineItem[]>(() => {
    const saved = readStorage<unknown>(STORAGE_KEYS.rfqCart, []);
    return Array.isArray(saved) ? (saved as RfqLineItem[]) : [];
  });

  const [quotes, setQuotes] = useState<RfqQuoteRecord[]>(() => {
    const saved = readStorage<unknown>(STORAGE_KEYS.quotes, []);
    return Array.isArray(saved) ? (saved as RfqQuoteRecord[]) : [];
  });

  const [adminPin, setAdminPin] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.adminPin) || DEFAULT_ADMIN_PIN;
    } catch {
      return DEFAULT_ADMIN_PIN;
    }
  });
  const [adminPinConfig, setAdminPinConfig] = useState<AdminPinConfig | null>(() => {
    const saved = readStorage<unknown>(STORAGE_KEYS.adminPinConfig, null);
    return isValidPinConfig(saved) ? saved : null;
  });
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [cloudUserUid, setCloudUserUid] = useState<string | null>(null);
  const [cloudUserEmail, setCloudUserEmail] = useState<string | null>(null);
  const [isCloudAdmin, setIsCloudAdmin] = useState(false);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const [isPublishingSettings, setIsPublishingSettings] = useState(false);
  const [isPublishingCatalog, setIsPublishingCatalog] = useState(false);
  const [isPublishingAnnouncements, setIsPublishingAnnouncements] = useState(false);
  const [lastSubmitSyncState, setLastSubmitSyncState] = useState<
    'idle' | 'syncing' | 'synced' | 'offline'
  >('idle');

  const seenCloudQuoteIdsRef = useRef<Set<string> | null>(null);
  const pendingQuoteUpdatesRef = useRef<Map<string, { timer: number; quote: RfqQuoteRecord }>>(
    new Map()
  );

  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [showIntro, setShowIntro] = useState(() => settings.introEnabled !== false);
  const [introRunKey, setIntroRunKey] = useState(0);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const [activeMainCategoryId, setActiveMainCategoryId] = useState<string | 'all' | null>(
    'engineering-services'
  );
  const [searchQuery, setSearchQuery] = useState('');

  const [activeItem, setActiveItem] = useState<CatalogItem | null>(null);
  const [isCustomItemOpen, setIsCustomItemOpen] = useState(false);
  const [isRfqOpen, setIsRfqOpen] = useState(false);
  const [isAdminAuthOpen, setIsAdminAuthOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [activePdfQuoteId, setActivePdfQuoteId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = lang === 'en' ? settings.companyNameEn : settings.companyNameAr;
    try {
      localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {
      // ignore
    }
  }, [lang, settings.companyNameAr, settings.companyNameEn]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    document.documentElement.style.colorScheme = isDarkMode ? 'dark' : 'light';
    try {
      localStorage.setItem(STORAGE_KEYS.theme, isDarkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDarkMode]);

  useEffect(() => writeStorage(STORAGE_KEYS.settings, settings), [settings]);
  useEffect(() => writeStorage(STORAGE_KEYS.introAudio, introAudio), [introAudio]);
  useEffect(() => writeStorage(STORAGE_KEYS.categories, mainCategories), [mainCategories]);
  useEffect(() => writeStorage(STORAGE_KEYS.items, items), [items]);
  useEffect(() => writeStorage(STORAGE_KEYS.announcements, announcements), [announcements]);
  useEffect(() => writeStorage(STORAGE_KEYS.rfqCart, rfqCart), [rfqCart]);
  useEffect(() => writeStorage(STORAGE_KEYS.quotes, quotes), [quotes]);
  useEffect(() => {
    if (adminPinConfig) {
      writeStorage(STORAGE_KEYS.adminPinConfig, adminPinConfig);
    }
  }, [adminPinConfig]);

  const isAdminOpenRef = useRef(false);
  useEffect(() => {
    isAdminOpenRef.current = isAdminOpen;
  }, [isAdminOpen]);

  const lastPublicSyncAtRef = useRef<number>(0);

  // Load published company settings, logo, catalog, announcements, and PIN hash on mount & foreground resume
  useEffect(() => {
    let active = true;

    const syncPublicData = (force = false) => {
      if (!force && isAdminOpenRef.current) return;
      const now = Date.now();
      if (!force && now - lastPublicSyncAtRef.current < 30_000) return;
      lastPublicSyncAtRef.current = now;

      void loadPublicSiteSettings().then((remote) => {
        if (!active || !remote) return;
        setSettings((prev) => ({ ...prev, ...remote }));
        if (remote.introEnabled === false) {
          setShowIntro(false);
        }
      });
      void loadIntroAudioConfig().then((remoteAudio) => {
        if (!active || !remoteAudio) return;
        setIntroAudio(remoteAudio);
      });
      void loadPublicCatalog().then((remoteCatalog) => {
        if (!active || !remoteCatalog) return;
        if (remoteCatalog.categories.length > 0) {
          setMainCategories((prev) => {
            const prevImages = new Map(prev.map((c) => [c.id, c.image]));
            return remoteCatalog.categories.map((cat) => ({
              ...cat,
              image: cat.image || prevImages.get(cat.id) || '',
            }));
          });
        }
        if (remoteCatalog.items.length > 0) {
          setItems((prev) => {
            const prevImages = new Map(prev.map((it) => [it.id, it.image]));
            return remoteCatalog.items.map((item) => ({
              ...item,
              image: item.image || prevImages.get(item.id) || '',
            }));
          });
        }
      });
      void loadPublicAnnouncements().then((remoteAnnouncements) => {
        if (!active || !remoteAnnouncements || remoteAnnouncements.length === 0) return;
        setAnnouncements(remoteAnnouncements);
      });
      void loadAdminPinConfig().then((remotePinConfig) => {
        if (!active || !remotePinConfig) return;
        setAdminPinConfig(remotePinConfig);
        try {
          localStorage.removeItem(STORAGE_KEYS.adminPin);
        } catch {
          // ignore
        }
      });
    };

    syncPublicData(true);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncPublicData(false);
      }
    };
    const handleFocus = () => syncPublicData(false);

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);

    return () => {
      active = false;
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  // Track Firebase Auth readiness and verified admin status
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setCloudUserUid(null);
        setCloudUserEmail(null);
        setIsCloudAdmin(false);
        setCloudSyncError(null);
        seenCloudQuoteIdsRef.current = null;
        setAuthReady(true);
        return;
      }

      const allowed = await checkIsCloudAdmin(user.uid, user.email, user.emailVerified);
      setCloudUserUid(user.uid);
      setCloudUserEmail(user.email);
      setIsCloudAdmin(allowed);
      if (allowed) {
        setIsAdmin(true);
        setCloudSyncError(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Live Firestore inbox subscription strictly for verified owner/admin
  useEffect(() => {
    if (!authReady || !isCloudAdmin || !cloudUserUid) return;

    const unsubscribe = subscribeToAdminQuotes(
      (cloudQuotes) => {
        setCloudSyncError(null);
        const prevSeen = seenCloudQuoteIdsRef.current;
        const nextSeen = new Set(cloudQuotes.map((q) => q.id));

        if (prevSeen !== null) {
          const freshClientQuote = cloudQuotes.find(
            (q) => q.source === 'client' && !prevSeen.has(q.id)
          );
          if (freshClientQuote) {
            setToast(
              lang === 'en'
                ? `New RFQ received: ${freshClientQuote.refNumber}`
                : `وصل طلب عرض سعر جديد: ${freshClientQuote.refNumber}`
            );
          }
        }
        seenCloudQuoteIdsRef.current = nextSeen;

        setQuotes((localQuotes) => {
          const cloudIds = new Set(cloudQuotes.map((q) => q.id));
          const unsyncedLocal = localQuotes.filter((q) => !cloudIds.has(q.id));
          return [...cloudQuotes, ...unsyncedLocal];
        });
      },
      () => {
        setCloudSyncError(
          lang === 'en'
            ? 'Could not sync cloud quotes. Check connection or permissions.'
            : 'تعذر تحديث الطلبات السحابية. يرجى التحقق من الاتصال أو الصلاحيات.'
        );
      }
    );

    return () => {
      unsubscribe();
    };
  }, [authReady, isCloudAdmin, cloudUserUid, lang]);

  // Clear pending debounced quote write timers on unmount
  useEffect(() => {
    const mapRef = pendingQuoteUpdatesRef.current;
    return () => {
      for (const entry of mapRef.values()) {
        window.clearTimeout(entry.timer);
      }
      mapRef.clear();
    };
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activePdfQuoteId) {
          setActivePdfQuoteId(null);
        } else {
          setActiveItem(null);
          setIsCustomItemOpen(false);
          setIsRfqOpen(false);
          setIsAdminAuthOpen(false);
          setIsAdminOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activePdfQuoteId]);

  useEffect(() => {
    const hasOverlay = Boolean(
      activeItem ||
        isCustomItemOpen ||
        isRfqOpen ||
        isAdminAuthOpen ||
        isAdminOpen ||
        activePdfQuoteId ||
        isMobileNavOpen
    );
    document.body.style.overflow = hasOverlay ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [
    activeItem,
    isCustomItemOpen,
    isRfqOpen,
    isAdminAuthOpen,
    isAdminOpen,
    activePdfQuoteId,
    isMobileNavOpen,
  ]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateHome = () => {
    setActivePage('home');
    setSearchQuery('');
    scrollToTop();
  };

  const handleNavigateAbout = () => {
    setActivePage('about');
    scrollToTop();
  };

  const handleNavigateAnnouncements = () => {
    setActivePage('announcements');
    scrollToTop();
  };

  const handleNavigateCategory = (categoryId: string | 'all') => {
    setActiveMainCategoryId(categoryId);
    setSearchQuery('');
    setActivePage('catalog');
    scrollToTop();
  };

  const handleAddCatalogItemToRfq = (payload: {
    item: CatalogItem;
    unit: string;
    quantity: number;
    notes: string;
  }) => {
    const description = isEn ? payload.item.nameEn : payload.item.nameAr;
    setRfqCart((prev) => {
      const existing = prev.find(
        (line) =>
          line.itemId === payload.item.id &&
          line.unit === payload.unit &&
          (line.notes || '') === payload.notes
      );
      if (existing) {
        return prev.map((line) =>
          line.id === existing.id
            ? { ...line, quantity: line.quantity + payload.quantity }
            : line
        );
      }
      return [
        ...prev,
        {
          id: `rfq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          itemId: payload.item.id,
          isCustom: false,
          description,
          techTermEn: payload.item.techTermEn,
          unit: payload.unit,
          quantity: payload.quantity,
          unitPrice: null,
          image: payload.item.image,
          notes: payload.notes || undefined,
        },
      ];
    });
    showToast(isEn ? 'Added to RFQ list' : 'تمت الإضافة إلى طلب عرض السعر');
  };

  const handleQuickAddItem = (item: CatalogItem) => {
    handleAddCatalogItemToRfq({
      item,
      unit: isEn ? item.unitEn : item.unitAr,
      quantity: 1,
      notes: '',
    });
  };

  const handleAddCustomItem = (payload: {
    description: string;
    unit: string;
    quantity: number;
    notes: string;
  }) => {
    setRfqCart((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        isCustom: true,
        description: payload.description,
        unit: payload.unit,
        quantity: payload.quantity,
        unitPrice: null,
        notes: payload.notes || undefined,
      },
    ]);
    showToast(isEn ? 'Custom item added to RFQ list' : 'تمت إضافة البند المخصص إلى الطلب');
  };

  const flushPendingQuoteUpdates = () => {
    const map = pendingQuoteUpdatesRef.current;
    for (const [id, entry] of map.entries()) {
      window.clearTimeout(entry.timer);
      map.delete(id);
      if (isCloudAdmin) {
        void updateAdminQuoteInCloud(entry.quote).catch(() => {
          showToast(
            isEn
              ? 'Failed to sync quote changes to cloud.'
              : 'تعذر حفظ تعديلات عرض السعر سحابياً.'
          );
        });
      }
    }
  };

  const handleSubmitRfq = (customer: CustomerInfo): RfqQuoteRecord => {
    const uniqueSuffix = Math.random().toString(36).slice(2, 7);
    const newQuote: RfqQuoteRecord = {
      id: `q-${Date.now()}-${uniqueSuffix}`,
      refNumber: formatQuoteRefNumber(quotes.length),
      createdAt: new Date().toISOString(),
      status: 'pending',
      source: 'client',
      customer,
      items: rfqCart.map((item) => ({ ...item, unitPrice: null })),
      preamble: isEn ? settings.preambleEn : settings.preambleAr,
      terms: isEn ? settings.termsEn : settings.termsAr,
      currency: isEn ? settings.currencyEn : settings.currencyAr,
      subtotal: 0,
      lang,
    };
    setQuotes((prev) => [newQuote, ...prev]);
    setRfqCart([]);
    setLastSubmitSyncState('syncing');

    void submitClientQuoteToCloud(newQuote)
      .then(() => {
        setLastSubmitSyncState('synced');
        showToast(
          isEn
            ? 'Request sent to Marasi management.'
            : 'تم إرسال طلب عرض السعر إلى إدارة مراسي بنجاح.'
        );
      })
      .catch(() => {
        setLastSubmitSyncState('offline');
        showToast(
          isEn
            ? 'Saved locally — cloud delivery unavailable right now.'
            : 'تم حفظ الطلب محلياً — تعذر الإرسال السحابي حالياً.'
        );
      });

    return newQuote;
  };

  const handleCreateNewAdminQuote = (): RfqQuoteRecord => {
    const uniqueSuffix = Math.random().toString(36).slice(2, 7);
    const created: RfqQuoteRecord = {
      id: `q-${Date.now()}-${uniqueSuffix}`,
      refNumber: formatQuoteRefNumber(quotes.length),
      createdAt: new Date().toISOString(),
      status: 'pending',
      source: 'admin',
      customer: {
        companyName: '',
        contactName: '',
        phone: '',
        email: '',
        address: '',
        notes: '',
      },
      items: [
        {
          id: `line-${Date.now()}`,
          isCustom: true,
          description: '',
          unit: isEn ? 'Unit' : 'عدد',
          quantity: 1,
          unitPrice: null,
        },
      ],
      preamble: isEn ? settings.preambleEn : settings.preambleAr,
      terms: isEn ? settings.termsEn : settings.termsAr,
      currency: isEn ? settings.currencyEn : settings.currencyAr,
      subtotal: 0,
      lang,
    };
    setQuotes((prev) => [created, ...prev]);
    if (isCloudAdmin) {
      void createAdminQuoteInCloud(created).catch(() => {
        showToast(
          isEn
            ? 'Draft saved locally; cloud sync failed.'
            : 'تم إنشاء العرض محلياً؛ تعذرت المزامنة السحابية.'
        );
      });
    }
    return created;
  };

  const handleUpdateQuote = (updated: RfqQuoteRecord) => {
    setQuotes((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
    if (!isCloudAdmin) return;

    const map = pendingQuoteUpdatesRef.current;
    const prevEntry = map.get(updated.id);
    if (prevEntry) {
      window.clearTimeout(prevEntry.timer);
    }
    const timer = window.setTimeout(() => {
      map.delete(updated.id);
      void updateAdminQuoteInCloud(updated).catch(() => {
        showToast(
          isEn
            ? 'Could not sync quote updates to cloud.'
            : 'تعذر مزامنة تعديلات عرض السعر سحابياً.'
        );
      });
    }, 1200);
    map.set(updated.id, { timer, quote: updated });
  };

  const handleDeleteQuote = (id: string) => {
    const map = pendingQuoteUpdatesRef.current;
    const pending = map.get(id);
    if (pending) {
      window.clearTimeout(pending.timer);
      map.delete(id);
    }
    setQuotes((prev) => prev.filter((q) => q.id !== id));
    if (activePdfQuoteId === id) setActivePdfQuoteId(null);
    if (isCloudAdmin) {
      void deleteAdminQuoteInCloud(id).catch(() => {
        showToast(
          isEn
            ? 'Deleted locally; cloud delete failed.'
            : 'تم الحذف محلياً؛ تعذر الحذف من السحابة.'
        );
      });
    }
    showToast(isEn ? 'Quotation deleted.' : 'تم حذف الطلب بنجاح.');
  };

  const handleGoogleSignIn = async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const allowed = await checkIsCloudAdmin(
        cred.user.uid,
        cred.user.email,
        cred.user.emailVerified
      );
      if (!allowed) {
        await signOut(auth);
        return {
          ok: false,
          error: isEn
            ? `Access restricted to the owner account (${ADMIN_OWNER_EMAIL}).`
            : `دخول الإدارة السحابي متاح فقط لحساب المالك (${ADMIN_OWNER_EMAIL}).`,
        };
      }
      setCloudUserUid(cred.user.uid);
      setCloudUserEmail(cred.user.email);
      setIsCloudAdmin(true);
      setIsAdmin(true);
      setIsAdminOpen(true);
      showToast(
        isEn
          ? 'Connected to live cloud RFQ inbox.'
          : 'تم تفعيل استقبال الطلبات السحابي بنجاح.'
      );
      return { ok: true };
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as { code?: string }).code) : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return { ok: false };
      }
      if (code === 'auth/popup-blocked') {
        return {
          ok: false,
          error: isEn
            ? 'The browser blocked the sign-in popup. Please allow popups for this site and try again.'
            : 'المتصفح منع فتح نافذة تسجيل الدخول. اسمح بالنوافذ المنبثقة لهذا الموقع وجرّب مرة أخرى.',
        };
      }
      if (code === 'auth/unauthorized-domain') {
        return {
          ok: false,
          error: isEn
            ? `This domain (${window.location.hostname}) is not authorized in Firebase Auth.`
            : `هذا الرابط (${window.location.hostname}) غير مضاف في النطاقات المسموح بها في Firebase.`,
        };
      }
      if (code === 'auth/network-request-failed') {
        return {
          ok: false,
          error: isEn
            ? 'Network error during Google sign-in. Please check your internet connection.'
            : 'تعذر الاتصال بالإنترنت أثناء تسجيل الدخول بحساب جوجل.',
        };
      }
      return {
        ok: false,
        error: isEn
          ? `Google sign-in failed${code ? ` (${code})` : ''}. Please open in Chrome/Safari and try again.`
          : `تعذر تسجيل الدخول بحساب جوجل${code ? ` (${code})` : ''}. جرّب فتح الموقع في متصفح Chrome أو Safari والمحاولة مرة أخرى.`,
      };
    }
  };

  const handlePublishSettings = async () => {
    if (!isCloudAdmin) return;
    setIsPublishingSettings(true);
    try {
      await savePublicSiteSettings(settings);
      await publishIntroAudioConfig(introAudio);
      showToast(
        isEn
          ? 'Company info, logo & intro audio published to all apps.'
          : 'تم نشر بيانات الشركة والشعار وإعدادات الافتتاحية والصوت لجميع العملاء.'
      );
    } catch {
      showToast(
        isEn
          ? 'Failed to publish settings. Please retry.'
          : 'تعذر نشر الإعدادات سحابياً. يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setIsPublishingSettings(false);
    }
  };

  const handlePublishCatalog = async () => {
    if (!isCloudAdmin) return;
    setIsPublishingCatalog(true);
    try {
      await publishPublicCatalog(mainCategories, items);
      showToast(
        isEn
          ? 'Departments, items, and images published to all apps.'
          : 'تم نشر الأقسام الرئيسية والفرعية والصور لجميع تطبيقات العملاء بنجاح.'
      );
    } catch {
      showToast(
        isEn
          ? 'Failed to publish catalog. Please retry.'
          : 'تعذر نشر الأقسام والبنود سحابياً. يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setIsPublishingCatalog(false);
    }
  };

  const handlePublishAnnouncements = async () => {
    if (!isCloudAdmin) return;
    setIsPublishingAnnouncements(true);
    try {
      await publishPublicAnnouncements(announcements);
      showToast(
        isEn
          ? 'News & events published to all customer apps.'
          : 'تم نشر الأخبار والأحداث لجميع تطبيقات العملاء بنجاح.'
      );
    } catch {
      showToast(
        isEn
          ? 'Failed to publish events. Please retry.'
          : 'تعذر نشر الأخبار والأحداث سحابياً. يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setIsPublishingAnnouncements(false);
    }
  };

  const handleVerifyAdminPin = async (pin: string): Promise<boolean> => {
    // Always fetch latest cloud PIN hash before checking so mobile APKs immediately reject old passwords
    const latestRemote = await loadAdminPinConfig();
    const effectiveConfig = latestRemote ?? adminPinConfig;
    if (latestRemote) {
      setAdminPinConfig(latestRemote);
      try {
        localStorage.removeItem(STORAGE_KEYS.adminPin);
      } catch {
        // ignore
      }
    }

    const ok = effectiveConfig
      ? await verifyPinAgainstConfig(pin, effectiveConfig)
      : verifyAdminPin(pin, adminPin);

    if (ok) {
      setIsAdmin(true);
      setIsAdminOpen(true);
      return true;
    }
    return false;
  };

  const handleChangePassword = async (newPin: string): Promise<void> => {
    const trimmed = newPin.trim();
    const hashed = await createAdminPinConfig(trimmed);
    setAdminPinConfig(hashed);
    setAdminPin(trimmed);
    try {
      localStorage.removeItem(STORAGE_KEYS.adminPin);
      localStorage.setItem(STORAGE_KEYS.adminPinConfig, JSON.stringify(hashed));
    } catch {
      // ignore
    }

    if (isCloudAdmin) {
      try {
        await publishAdminPinConfig(hashed);
        showToast(
          isEn
            ? 'Admin password encrypted & synced to all mobile apps.'
            : 'تم تشفير كلمة السر ومزامنتها تلقائياً على جميع تطبيقات الموبايل.'
        );
      } catch {
        showToast(
          isEn
            ? 'Password updated locally; cloud sync failed.'
            : 'تم تحديث كلمة السر محلياً فقط؛ تعذرت المزامنة السحابية.'
        );
      }
      return;
    }

    showToast(
      isEn
        ? 'Password updated locally only. Connect Google to sync to mobile apps.'
        : 'تم التحديث محلياً فقط — اربط حساب جوجل لمزامنتها على تطبيقات الموبايل.'
    );
  };

  const handleExportBackup = () => {
    const payload: AppBackupPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      mainCategories,
      items,
      quotes,
      announcements,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `marasi-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(isEn ? 'Backup exported.' : 'تم تصدير النسخة الاحتياطية بنجاح.');
  };

  const handleImportBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!validateBackupPayload(parsed)) {
          showToast(isEn ? 'Invalid backup file format.' : 'ملف النسخة الاحتياطية غير صالح.');
          return;
        }
        setSettings({ ...DEFAULT_SETTINGS, ...parsed.settings });
        if (parsed.mainCategories.length > 0) setMainCategories(parsed.mainCategories);
        if (parsed.items.length > 0) setItems(parsed.items);
        if (Array.isArray(parsed.announcements)) setAnnouncements(parsed.announcements);
        setQuotes(parsed.quotes);
        showToast(isEn ? 'Backup imported successfully.' : 'تم استيراد النسخة الاحتياطية بنجاح.');
      } catch {
        showToast(isEn ? 'Could not read JSON file.' : 'تعذر قراءة ملف JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetDefaults = () => {
    setSettings(DEFAULT_SETTINGS);
    setMainCategories(DEFAULT_MAIN_CATEGORIES);
    setItems(DEFAULT_CATALOG_ITEMS);
    setAnnouncements(DEFAULT_ANNOUNCEMENTS);
    setQuotes([]);
    setRfqCart([]);
    setActiveMainCategoryId('engineering-services');
    showToast(isEn ? 'Default settings restored.' : 'تمت استعادة الإعدادات والبيانات الافتراضية.');
  };

  const activeCategoryName = activeItem
    ? (() => {
        const cat = mainCategories.find((c) => c.id === activeItem.mainCategoryId);
        return cat ? (isEn ? cat.nameEn : cat.nameAr) : '';
      })()
    : '';

  const activePdfQuote = quotes.find((q) => q.id === activePdfQuoteId) ?? null;
  const activeAnnouncementsCount = announcements.filter((a) => a.active).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#141413]">
      {showIntro && (
        <MarasiIntroSplash
          key={introRunKey}
          logoSrc={settings.logoImage}
          companyNameAr={settings.companyNameAr}
          companyNameEn={settings.companyNameEn}
          lang={lang}
          enabled={settings.introEnabled !== false}
          musicEnabled={settings.introMusicEnabled !== false}
          voiceEnabled={settings.introVoiceEnabled === true}
          musicVolume={settings.introMusicVolume ?? 1}
          voiceVolume={settings.introVoiceVolume ?? 0}
          durationSec={settings.introDurationSec ?? 6.5}
          voiceDelaySec={settings.introVoiceDelaySec ?? 0}
          customMusicSrc={introAudio.musicDataUrl}
          customVoiceSrc={introAudio.voiceDataUrl}
          onComplete={() => setShowIntro(false)}
        />
      )}
      <SidebarNav
        lang={lang}
        settings={settings}
        mainCategories={mainCategories}
        activePage={activePage}
        activeMainCategoryId={activeMainCategoryId}
        activeAnnouncementsCount={activeAnnouncementsCount}
        rfqCount={rfqCart.length}
        isAdmin={isAdmin}
        isMobileOpen={isMobileNavOpen}
        onSetMobileOpen={setIsMobileNavOpen}
        onNavigateHome={handleNavigateHome}
        onNavigateAbout={handleNavigateAbout}
        onNavigateAnnouncements={handleNavigateAnnouncements}
        onNavigateCategory={handleNavigateCategory}
        onOpenCustomItem={() => setIsCustomItemOpen(true)}
        onOpenRfq={() => setIsRfqOpen(true)}
        onToggleLanguage={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
        onOpenAdminEntry={() => {
          if (isAdmin) {
            setIsAdminOpen(true);
          } else {
            setIsAdminAuthOpen(true);
          }
        }}
      />

      <div className="flex-1 flex flex-col lg:ps-[272px] min-w-0">
        <NewsTicker
          lang={lang}
          announcements={announcements}
          onOpenAnnouncements={handleNavigateAnnouncements}
        />

        <main className="flex-1">
          {activePage === 'home' && (
            <Hero
              lang={lang}
              settings={settings}
              onExploreDepartments={() => handleNavigateCategory('all')}
              onOpenCustomItem={() => setIsCustomItemOpen(true)}
            />
          )}

          {activePage === 'catalog' && (
            <CatalogSection
              lang={lang}
              mainCategories={mainCategories}
              items={items}
              activeMainCategoryId={activeMainCategoryId}
              searchQuery={searchQuery}
              isAdmin={isAdmin}
              onSelectMainCategory={setActiveMainCategoryId}
              onSearchChange={setSearchQuery}
              onOpenItem={setActiveItem}
              onQuickAddItem={handleQuickAddItem}
              onOpenCustomItem={() => setIsCustomItemOpen(true)}
              onOpenAdmin={() => setIsAdminOpen(true)}
            />
          )}

          {activePage === 'announcements' && (
            <AnnouncementsSection
              lang={lang}
              announcements={announcements}
              isAdmin={isAdmin}
              onOpenAdmin={() => setIsAdminOpen(true)}
            />
          )}

          {activePage === 'about' && (
            <StorySection
              lang={lang}
              settings={settings}
              onOpenRfq={() => setIsRfqOpen(true)}
              onOpenCustomItem={() => setIsCustomItemOpen(true)}
            />
          )}
        </main>

        <Footer
          lang={lang}
          settings={settings}
          mainCategories={mainCategories}
          isAdmin={isAdmin}
          onNavigateCategory={handleNavigateCategory}
          onOpenCustomItem={() => setIsCustomItemOpen(true)}
          onOpenAdminEntry={() => {
            if (isAdmin) {
              setIsAdminOpen(true);
            } else {
              setIsAdminAuthOpen(true);
            }
          }}
        />
      </div>

      <ItemDetailModal
        lang={lang}
        item={activeItem}
        categoryName={activeCategoryName}
        onClose={() => setActiveItem(null)}
        onAddToRfq={handleAddCatalogItemToRfq}
      />

      <CustomItemModal
        lang={lang}
        isOpen={isCustomItemOpen}
        onClose={() => setIsCustomItemOpen(false)}
        onAddCustom={handleAddCustomItem}
      />

      <RfqDrawer
        lang={lang}
        isOpen={isRfqOpen}
        items={rfqCart}
        quotes={quotes}
        settings={settings}
        lastSubmitSyncState={lastSubmitSyncState}
        onClose={() => setIsRfqOpen(false)}
        onUpdateQuantity={(id, qty) =>
          setRfqCart((prev) => prev.map((it) => (it.id === id ? { ...it, quantity: qty } : it)))
        }
        onUpdateUnit={(id, unit) =>
          setRfqCart((prev) => prev.map((it) => (it.id === id ? { ...it, unit } : it)))
        }
        onRemoveItem={(id) => setRfqCart((prev) => prev.filter((it) => it.id !== id))}
        onOpenCustomItem={() => setIsCustomItemOpen(true)}
        onSubmitRfq={handleSubmitRfq}
        onOpenPdfPreview={(quote) => {
          setToast(null);
          setActivePdfQuoteId(quote.id);
        }}
      />

      <AdminAuthModal
        lang={lang}
        isOpen={isAdminAuthOpen}
        onClose={() => setIsAdminAuthOpen(false)}
        onVerifyPin={handleVerifyAdminPin}
        onGoogleSignIn={handleGoogleSignIn}
      />

      <AdminDrawer
        lang={lang}
        isOpen={isAdminOpen}
        settings={settings}
        introAudio={introAudio}
        mainCategories={mainCategories}
        items={items}
        announcements={announcements}
        quotes={quotes}
        isCloudAdmin={isCloudAdmin}
        cloudUserEmail={cloudUserEmail}
        cloudSyncError={cloudSyncError}
        isPublishingSettings={isPublishingSettings}
        isPublishingCatalog={isPublishingCatalog}
        isPublishingAnnouncements={isPublishingAnnouncements}
        onGoogleSignIn={handleGoogleSignIn}
        onPublishSettings={handlePublishSettings}
        onPublishCatalog={handlePublishCatalog}
        onPublishAnnouncements={handlePublishAnnouncements}
        onClose={() => {
          flushPendingQuoteUpdates();
          setIsAdminOpen(false);
        }}
        onLock={() => {
          flushPendingQuoteUpdates();
          setIsAdmin(false);
          setIsAdminOpen(false);
          if (auth.currentUser) {
            void signOut(auth);
          }
        }}
        onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
        onUpdateIntroAudio={(patch) => setIntroAudio((prev) => ({ ...prev, ...patch }))}
        onPreviewIntro={() => {
          setIntroRunKey((k) => k + 1);
          setShowIntro(true);
        }}
        onSaveCategories={setMainCategories}
        onSaveItems={setItems}
        onSaveAnnouncements={setAnnouncements}
        onUpdateQuote={handleUpdateQuote}
        onCreateNewQuote={handleCreateNewAdminQuote}
        onDeleteQuote={handleDeleteQuote}
        onOpenPdfPreview={(quote) => {
          flushPendingQuoteUpdates();
          setToast(null);
          setActivePdfQuoteId(quote.id);
        }}
        onChangePassword={handleChangePassword}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetDefaults={handleResetDefaults}
        onNotify={showToast}
      />

      <QuotationPdfModal
        lang={lang}
        quote={activePdfQuote}
        settings={settings}
        onClose={() => setActivePdfQuoteId(null)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] bg-[#141413] text-[#F8F8F6] px-5 py-3 rounded-sm shadow-lg text-xs sm:text-sm font-medium whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { AdminAuthModal } from './components/AdminAuthModal';
import { AdminDrawer } from './components/AdminDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CustomItemModal } from './components/CustomItemModal';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { ItemDetailModal } from './components/ItemDetailModal';
import { QuotationPdfModal } from './components/QuotationPdfModal';
import { RfqDrawer } from './components/RfqDrawer';
import { ActivePage, SidebarNav } from './components/SidebarNav';
import { StorySection } from './components/StorySection';
import {
  DEFAULT_CATALOG_ITEMS,
  DEFAULT_MAIN_CATEGORIES,
  DEFAULT_SETTINGS,
} from './data/marasiData';
import {
  AppBackupPayload,
  CatalogItem,
  CompanySettings,
  CustomerInfo,
  Language,
  MainCategory,
  RfqLineItem,
  RfqQuoteRecord,
} from './types/store';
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
  rfqCart: 'marasi_rfq_cart_v1',
  quotes: 'marasi_quotes_v1',
  adminPin: 'marasi_admin_pin_v1',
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

  const [settings, setSettings] = useState<CompanySettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage<Partial<CompanySettings>>(STORAGE_KEYS.settings, {}),
  }));

  const [mainCategories, setMainCategories] = useState<MainCategory[]>(() => {
    const saved = readStorage<MainCategory[]>(STORAGE_KEYS.categories, DEFAULT_MAIN_CATEGORIES);
    return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_MAIN_CATEGORIES;
  });

  const [items, setItems] = useState<CatalogItem[]>(() => {
    const saved = readStorage<CatalogItem[]>(STORAGE_KEYS.items, DEFAULT_CATALOG_ITEMS);
    return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_CATALOG_ITEMS;
  });

  const [rfqCart, setRfqCart] = useState<RfqLineItem[]>(() =>
    readStorage<RfqLineItem[]>(STORAGE_KEYS.rfqCart, [])
  );

  const [quotes, setQuotes] = useState<RfqQuoteRecord[]>(() =>
    readStorage<RfqQuoteRecord[]>(STORAGE_KEYS.quotes, [])
  );

  const [adminPin, setAdminPin] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.adminPin) || DEFAULT_ADMIN_PIN;
    } catch {
      return DEFAULT_ADMIN_PIN;
    }
  });
  const [isAdmin, setIsAdmin] = useState(false);

  const [activePage, setActivePage] = useState<ActivePage>('home');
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

  useEffect(() => writeStorage(STORAGE_KEYS.settings, settings), [settings]);
  useEffect(() => writeStorage(STORAGE_KEYS.categories, mainCategories), [mainCategories]);
  useEffect(() => writeStorage(STORAGE_KEYS.items, items), [items]);
  useEffect(() => writeStorage(STORAGE_KEYS.rfqCart, rfqCart), [rfqCart]);
  useEffect(() => writeStorage(STORAGE_KEYS.quotes, quotes), [quotes]);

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

  const handleSubmitRfq = (customer: CustomerInfo): RfqQuoteRecord => {
    const newQuote: RfqQuoteRecord = {
      id: `q-${Date.now()}`,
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
    return newQuote;
  };

  const handleCreateNewAdminQuote = (): RfqQuoteRecord => {
    const created: RfqQuoteRecord = {
      id: `q-${Date.now()}`,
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
    return created;
  };

  const handleUpdateQuote = (updated: RfqQuoteRecord) => {
    setQuotes((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
  };

  const handleDeleteQuote = (id: string) => {
    setQuotes((prev) => prev.filter((q) => q.id !== id));
    if (activePdfQuoteId === id) setActivePdfQuoteId(null);
    showToast(isEn ? 'Quotation deleted.' : 'تم حذف الطلب بنجاح.');
  };

  const handleVerifyAdminPin = (pin: string): boolean => {
    if (verifyAdminPin(pin, adminPin)) {
      setIsAdmin(true);
      setIsAdminOpen(true);
      return true;
    }
    return false;
  };

  const handleChangePassword = (newPin: string) => {
    setAdminPin(newPin);
    try {
      localStorage.setItem(STORAGE_KEYS.adminPin, newPin);
    } catch {
      // ignore
    }
  };

  const handleExportBackup = () => {
    const payload: AppBackupPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      mainCategories,
      items,
      quotes,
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

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#141413]">
      <SidebarNav
        lang={lang}
        settings={settings}
        mainCategories={mainCategories}
        activePage={activePage}
        activeMainCategoryId={activeMainCategoryId}
        rfqCount={rfqCart.length}
        isAdmin={isAdmin}
        isMobileOpen={isMobileNavOpen}
        onSetMobileOpen={setIsMobileNavOpen}
        onNavigateHome={handleNavigateHome}
        onNavigateAbout={handleNavigateAbout}
        onNavigateCategory={handleNavigateCategory}
        onOpenCustomItem={() => setIsCustomItemOpen(true)}
        onOpenRfq={() => setIsRfqOpen(true)}
        onToggleLanguage={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
        onOpenAdminEntry={() => {
          if (isAdmin) {
            setIsAdminOpen(true);
          } else {
            setIsAdminAuthOpen(true);
          }
        }}
      />

      <div className="flex-1 flex flex-col lg:ps-[272px] min-w-0">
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
      />

      <AdminDrawer
        lang={lang}
        isOpen={isAdminOpen}
        settings={settings}
        mainCategories={mainCategories}
        items={items}
        quotes={quotes}
        onClose={() => setIsAdminOpen(false)}
        onLock={() => {
          setIsAdmin(false);
          setIsAdminOpen(false);
        }}
        onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
        onSaveCategories={setMainCategories}
        onSaveItems={setItems}
        onUpdateQuote={handleUpdateQuote}
        onCreateNewQuote={handleCreateNewAdminQuote}
        onDeleteQuote={handleDeleteQuote}
        onOpenPdfPreview={(quote) => {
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

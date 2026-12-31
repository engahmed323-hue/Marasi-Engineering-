import { useState } from 'react';
import { Cloud, CloudOff, LogOut, X } from 'lucide-react';
import {
  AnnouncementItem,
  CatalogItem,
  CompanySettings,
  IntroAudioConfig,
  Language,
  MainCategory,
  RfqQuoteRecord,
} from '../types/store';
import { AdminAnnouncementsTab } from './admin/AdminAnnouncementsTab';
import { AdminCatalogTab } from './admin/AdminCatalogTab';
import { AdminQuotesTab } from './admin/AdminQuotesTab';
import { AdminSettingsTab } from './admin/AdminSettingsTab';

type AdminTab = 'quotes' | 'catalog' | 'announcements' | 'settings';

interface AdminDrawerProps {
  lang: Language;
  isOpen: boolean;
  settings: CompanySettings;
  introAudio: IntroAudioConfig;
  mainCategories: MainCategory[];
  items: CatalogItem[];
  announcements: AnnouncementItem[];
  quotes: RfqQuoteRecord[];
  isCloudAdmin: boolean;
  cloudUserEmail: string | null;
  cloudSyncError: string | null;
  isPublishingSettings: boolean;
  isPublishingCatalog: boolean;
  isPublishingAnnouncements: boolean;
  onGoogleSignIn: () => Promise<{ ok: boolean; error?: string }>;
  onPublishSettings: () => Promise<void>;
  onPublishCatalog: () => Promise<void>;
  onPublishAnnouncements: () => Promise<void>;
  onClose: () => void;
  onLock: () => void;
  onUpdateSettings: (patch: Partial<CompanySettings>) => void;
  onUpdateIntroAudio: (patch: Partial<IntroAudioConfig>) => void;
  onPreviewIntro: () => void;
  onSaveCategories: (categories: MainCategory[]) => void;
  onSaveItems: (items: CatalogItem[]) => void;
  onSaveAnnouncements: (announcements: AnnouncementItem[]) => void;
  onUpdateQuote: (quote: RfqQuoteRecord) => void;
  onCreateNewQuote: () => RfqQuoteRecord;
  onDeleteQuote: (id: string) => void;
  onOpenPdfPreview: (quote: RfqQuoteRecord) => void;
  onChangePassword: (newPin: string) => Promise<void>;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onResetDefaults: () => void;
  onNotify: (msg: string) => void;
}

export function AdminDrawer({
  lang,
  isOpen,
  settings,
  introAudio,
  mainCategories,
  items,
  announcements,
  quotes,
  isCloudAdmin,
  cloudUserEmail,
  cloudSyncError,
  isPublishingSettings,
  isPublishingCatalog,
  isPublishingAnnouncements,
  onGoogleSignIn,
  onPublishSettings,
  onPublishCatalog,
  onPublishAnnouncements,
  onClose,
  onLock,
  onUpdateSettings,
  onUpdateIntroAudio,
  onPreviewIntro,
  onSaveCategories,
  onSaveItems,
  onSaveAnnouncements,
  onUpdateQuote,
  onCreateNewQuote,
  onDeleteQuote,
  onOpenPdfPreview,
  onChangePassword,
  onExportBackup,
  onImportBackup,
  onResetDefaults,
  onNotify,
}: AdminDrawerProps) {
  const isEn = lang === 'en';
  const [tab, setTab] = useState<AdminTab>('quotes');
  const [isConnecting, setIsConnecting] = useState(false);

  if (!isOpen) return null;

  const handleConnectCloud = async () => {
    setIsConnecting(true);
    try {
      const res = await onGoogleSignIn();
      if (!res.ok && res.error) {
        onNotify(res.error);
      }
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141413]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Administration Panel' : 'لوحة الإدارة'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[780px] h-full bg-[#F8F8F6] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 h-16 bg-white border-b border-[#E2E2DC] flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#141413] truncate">
              {isEn ? 'Marasi Admin Panel' : 'لوحة إدارة مراسي'}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLock}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E2E2DC] rounded-sm text-xs font-medium text-[#5F5F59] hover:text-[#141413] hover:border-[#141413] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isEn ? 'Lock' : 'قفل'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? 'Close admin panel' : 'إغلاق لوحة الإدارة'}
              className="w-9 h-9 flex items-center justify-center text-[#5F5F59] hover:text-[#141413] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cloud Sync Strip (Admin Only) */}
        <div className="px-6 py-2 bg-[#F2F2EE] border-b border-[#E2E2DC] flex flex-wrap items-center justify-between gap-2 text-[11.5px] shrink-0">
          {isCloudAdmin ? (
            <div className="flex items-center gap-2 text-[#2F4838] min-w-0">
              <Cloud className="w-3.5 h-3.5 shrink-0" />
              <span className="font-medium truncate">
                {isEn
                  ? `Cloud inbox active (${cloudUserEmail ?? 'owner'})`
                  : `استقبال الطلبات السحابي مفعّل (${cloudUserEmail ?? 'حساب المالك'})`}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[#5F5F59] min-w-0">
              <CloudOff className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {isEn
                  ? 'Local mode only — connect Google to receive client RFQs live.'
                  : 'وضع محلي فقط — اربط حساب جوجل لاستقبال طلبات العملاء مباشرة.'}
              </span>
            </div>
          )}

          {!isCloudAdmin && (
            <button
              type="button"
              onClick={handleConnectCloud}
              disabled={isConnecting}
              className="px-2.5 py-1 bg-[#2F4838] text-white font-medium rounded-sm hover:bg-[#24382B] disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              {isConnecting
                ? isEn
                  ? 'Connecting...'
                  : 'جارٍ الربط...'
                : isEn
                  ? 'Connect Google'
                  : 'ربط حساب جوجل'}
            </button>
          )}

          {cloudSyncError && (
            <span className="text-[#991B1B] w-full">{cloudSyncError}</span>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-2.5 bg-white border-b border-[#E2E2DC] flex items-center gap-2 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => setTab('quotes')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-sm whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'quotes'
                ? 'bg-[#141413] text-white'
                : 'text-[#5F5F59] hover:text-[#141413] hover:bg-[#EFEFEC]'
            }`}
          >
            {isEn ? `RFQs & Quotes (${quotes.length})` : `الطلبات وعروض الأسعار (${quotes.length})`}
          </button>
          <button
            type="button"
            onClick={() => setTab('catalog')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-sm whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'catalog'
                ? 'bg-[#141413] text-white'
                : 'text-[#5F5F59] hover:text-[#141413] hover:bg-[#EFEFEC]'
            }`}
          >
            {isEn ? 'Departments & Items' : 'الأقسام والبنود'}
          </button>
          <button
            type="button"
            onClick={() => setTab('announcements')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-sm whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'announcements'
                ? 'bg-[#141413] text-white'
                : 'text-[#5F5F59] hover:text-[#141413] hover:bg-[#EFEFEC]'
            }`}
          >
            {isEn ? `Events (${announcements.length})` : `الأخبار والأحداث (${announcements.length})`}
          </button>
          <button
            type="button"
            onClick={() => setTab('settings')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-sm whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'settings'
                ? 'bg-[#141413] text-white'
                : 'text-[#5F5F59] hover:text-[#141413] hover:bg-[#EFEFEC]'
            }`}
          >
            {isEn ? 'Company, A4 & Backup' : 'بيانات الشركة والنسخ الاحتياطي'}
          </button>
        </div>

        {/* Active Tab Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">
          {tab === 'quotes' && (
            <AdminQuotesTab
              lang={lang}
              quotes={quotes}
              settings={settings}
              onUpdateQuote={onUpdateQuote}
              onCreateNewQuote={onCreateNewQuote}
              onDeleteQuote={onDeleteQuote}
              onOpenPdfPreview={onOpenPdfPreview}
            />
          )}

          {tab === 'catalog' && (
            <AdminCatalogTab
              lang={lang}
              mainCategories={mainCategories}
              items={items}
              isCloudAdmin={isCloudAdmin}
              isPublishingCatalog={isPublishingCatalog}
              onPublishCatalog={onPublishCatalog}
              onSaveCategories={onSaveCategories}
              onSaveItems={onSaveItems}
              onNotify={onNotify}
            />
          )}

          {tab === 'announcements' && (
            <AdminAnnouncementsTab
              lang={lang}
              announcements={announcements}
              isCloudAdmin={isCloudAdmin}
              isPublishingAnnouncements={isPublishingAnnouncements}
              onPublishAnnouncements={onPublishAnnouncements}
              onSaveAnnouncements={onSaveAnnouncements}
              onNotify={onNotify}
            />
          )}

          {tab === 'settings' && (
            <AdminSettingsTab
              lang={lang}
              settings={settings}
              introAudio={introAudio}
              isCloudAdmin={isCloudAdmin}
              isPublishingSettings={isPublishingSettings}
              onPublishSettings={onPublishSettings}
              onUpdateSettings={onUpdateSettings}
              onUpdateIntroAudio={onUpdateIntroAudio}
              onPreviewIntro={onPreviewIntro}
              onChangePassword={onChangePassword}
              onExportBackup={onExportBackup}
              onImportBackup={onImportBackup}
              onResetDefaults={onResetDefaults}
              onNotify={onNotify}
            />
          )}
        </div>
      </div>
    </div>
  );
}

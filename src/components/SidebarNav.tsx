import { useState } from 'react';
import {
  Building2,
  ChevronDown,
  ClipboardList,
  Globe,
  Home,
  Layers,
  Lock,
  Megaphone,
  Menu,
  Moon,
  PlusCircle,
  Sun,
  X,
} from 'lucide-react';
import { CompanySettings, Language, MainCategory } from '../types/store';
import { BrandLogo } from './BrandLogo';

export type ActivePage = 'home' | 'about' | 'catalog' | 'announcements';

interface SidebarNavProps {
  lang: Language;
  settings: CompanySettings;
  mainCategories: MainCategory[];
  activePage: ActivePage;
  activeMainCategoryId: string | 'all' | null;
  activeAnnouncementsCount: number;
  rfqCount: number;
  isAdmin: boolean;
  isMobileOpen: boolean;
  onSetMobileOpen: (open: boolean) => void;
  onNavigateHome: () => void;
  onNavigateAbout: () => void;
  onNavigateAnnouncements: () => void;
  onNavigateCategory: (categoryId: string | 'all') => void;
  onOpenCustomItem: () => void;
  onOpenRfq: () => void;
  onToggleLanguage: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenAdminEntry: () => void;
}

export function SidebarNav({
  lang,
  settings,
  mainCategories,
  activePage,
  activeMainCategoryId,
  activeAnnouncementsCount,
  rfqCount,
  isAdmin,
  isMobileOpen,
  onSetMobileOpen,
  onNavigateHome,
  onNavigateAbout,
  onNavigateAnnouncements,
  onNavigateCategory,
  onOpenCustomItem,
  onOpenRfq,
  onToggleLanguage,
  isDarkMode,
  onToggleDarkMode,
  onOpenAdminEntry,
}: SidebarNavProps) {
  const isEn = lang === 'en';
  const [isDeptsExpanded, setIsDeptsExpanded] = useState(true);
  const sortedCategories = [...mainCategories].sort((a, b) => a.sortOrder - b.sortOrder);

  const closeMobile = () => onSetMobileOpen(false);

  const handleAction = (fn: () => void) => {
    fn();
    closeMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white text-[#141413]">
      {/* Brand Lockup inside Sidebar */}
      <div className="px-5 pt-6 pb-5 border-b border-[#E2E2DC] flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => handleAction(onNavigateHome)}
          className="text-start hover:opacity-85 transition-opacity cursor-pointer min-w-0"
          aria-label={isEn ? settings.companyNameEn : settings.companyNameAr}
        >
          <BrandLogo
            variant="sidebar"
            logoSrc={settings.logoImage}
            companyNameAr={settings.companyNameAr}
            companyNameEn={settings.companyNameEn}
            lang={lang}
          />
        </button>

        <button
          type="button"
          onClick={closeMobile}
          aria-label={isEn ? 'Close menu' : 'إغلاق القائمة'}
          className="lg:hidden p-1.5 rounded-sm text-[#5F5F59] hover:text-[#141413] hover:bg-[#F2F2EE] transition-colors cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Stacked Vertical Navigation Tree */}
      <nav
        aria-label={isEn ? 'Main navigation tree' : 'القائمة الرئيسية'}
        className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1.5"
      >
        {/* Home */}
        <button
          type="button"
          onClick={() => handleAction(onNavigateHome)}
          aria-current={activePage === 'home' ? 'page' : undefined}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-sm text-sm font-medium transition-colors cursor-pointer text-start ${
            activePage === 'home'
              ? 'bg-[#141413] text-white'
              : 'text-[#141413] hover:bg-[#F2F2EE]'
          }`}
        >
          <Home className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          <span className="truncate">{isEn ? 'Home' : 'الرئيسية'}</span>
        </button>

        {/* About Us */}
        <button
          type="button"
          onClick={() => handleAction(onNavigateAbout)}
          aria-current={activePage === 'about' ? 'page' : undefined}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-sm text-sm font-medium transition-colors cursor-pointer text-start ${
            activePage === 'about'
              ? 'bg-[#141413] text-white'
              : 'text-[#141413] hover:bg-[#F2F2EE]'
          }`}
        >
          <Building2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          <span className="truncate">{isEn ? 'About Us' : 'من نحن'}</span>
        </button>

        {/* News & Events */}
        <button
          type="button"
          onClick={() => handleAction(onNavigateAnnouncements)}
          aria-current={activePage === 'announcements' ? 'page' : undefined}
          className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-sm text-sm font-medium transition-colors cursor-pointer text-start ${
            activePage === 'announcements'
              ? 'bg-[#141413] text-white'
              : 'text-[#141413] hover:bg-[#F2F2EE]'
          }`}
        >
          <span className="flex items-center gap-3 min-w-0">
            <Megaphone
              className={`w-4 h-4 shrink-0 ${
                activePage === 'announcements' ? 'text-[#C5D5CA]' : 'text-[#2F4838]'
              }`}
              strokeWidth={1.75}
            />
            <span className="truncate">{isEn ? 'News & Events' : 'الأحداث والأخبار'}</span>
          </span>
          {activeAnnouncementsCount > 0 && (
            <span
              className={`text-[11px] tabular-nums px-1.5 py-0.5 rounded-sm shrink-0 ${
                activePage === 'announcements'
                  ? 'bg-white/15 text-white'
                  : 'bg-[#2F4838]/12 text-[#2F4838]'
              }`}
            >
              {activeAnnouncementsCount}
            </span>
          )}
        </button>

        {/* Expandable Main Departments Tree */}
        <div className="pt-0.5">
          <button
            type="button"
            onClick={() => setIsDeptsExpanded((prev) => !prev)}
            aria-expanded={isDeptsExpanded}
            className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-sm text-sm font-medium transition-colors cursor-pointer text-start ${
              activePage === 'catalog'
                ? 'bg-[#F2F2EE] text-[#141413]'
                : 'text-[#141413] hover:bg-[#F2F2EE]'
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <Layers className="w-4 h-4 shrink-0 text-[#2F4838]" strokeWidth={1.75} />
              <span className="truncate">{isEn ? 'Main Departments' : 'الأقسام الرئيسية'}</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 shrink-0 text-[#5F5F59] transition-transform duration-200 ${
                isDeptsExpanded ? 'rotate-180' : ''
              }`}
              strokeWidth={1.75}
            />
          </button>

          {isDeptsExpanded && (
            <div className="mt-1 ms-5 ps-3.5 border-s border-[#E2E2DC] space-y-1">
              {sortedCategories.map((cat) => {
                const isSelected =
                  activePage === 'catalog' && activeMainCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleAction(() => onNavigateCategory(cat.id))}
                    aria-current={isSelected ? 'page' : undefined}
                    className={`relative w-full text-start px-3 py-2 rounded-sm text-[13px] leading-snug transition-colors cursor-pointer flex items-center gap-2 ${
                      isSelected
                        ? 'bg-[#2F4838] text-white font-medium'
                        : 'text-[#5F5F59] hover:text-[#141413] hover:bg-[#F8F8F6]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        isSelected ? 'bg-white' : 'bg-[#C9C8C0]'
                      }`}
                    />
                    <span className="truncate">{isEn ? cat.nameEn : cat.nameAr}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => handleAction(() => onNavigateCategory('all'))}
                aria-current={
                  activePage === 'catalog' && activeMainCategoryId === 'all' ? 'page' : undefined
                }
                className={`w-full text-start px-3 py-2 rounded-sm text-xs transition-colors cursor-pointer flex items-center gap-2 ${
                  activePage === 'catalog' && activeMainCategoryId === 'all'
                    ? 'bg-[#141413] text-white font-medium'
                    : 'text-[#5F5F59] hover:text-[#141413] hover:bg-[#F8F8F6]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    activePage === 'catalog' && activeMainCategoryId === 'all'
                      ? 'bg-white'
                      : 'bg-[#C9C8C0]'
                  }`}
                />
                <span>{isEn ? 'View All Items' : 'عرض جميع البنود'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Hairline Divider for Quotation Actions */}
        <div className="my-3 border-t border-[#E2E2DC]" />

        {/* Add Custom Item */}
        <button
          type="button"
          onClick={() => handleAction(onOpenCustomItem)}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-sm text-sm font-medium text-[#141413] border border-[#E2E2DC] bg-[#F8F8F6] hover:border-[#141413] hover:bg-white transition-colors cursor-pointer text-start"
        >
          <PlusCircle className="w-4 h-4 shrink-0 text-[#2F4838]" strokeWidth={1.75} />
          <span className="truncate">{isEn ? 'Add Custom Item' : 'إضافة بند مخصص'}</span>
        </button>

        {/* Request Quotation / Create RFQ */}
        <button
          type="button"
          onClick={() => handleAction(onOpenRfq)}
          className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-sm text-sm font-medium bg-[#141413] text-white hover:bg-[#2F4838] transition-colors cursor-pointer text-start"
        >
          <span className="flex items-center gap-3 min-w-0">
            <ClipboardList className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span className="truncate">{isEn ? 'Create RFQ' : 'عمل عرض سعر'}</span>
          </span>
          <span className="text-xs tabular-nums bg-white/15 px-2 py-0.5 rounded-sm shrink-0">
            {rfqCount}
          </span>
        </button>
      </nav>

      {/* Bottom Quiet Utility Actions */}
      <div className="px-3.5 py-4 border-t border-[#E2E2DC] space-y-2 bg-[#F8F8F6]/70">
        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-pressed={isDarkMode}
          aria-label={
            isDarkMode
              ? isEn
                ? 'Switch to light mode'
                : 'التبديل إلى الوضع النهاري'
              : isEn
                ? 'Switch to dark mode'
                : 'تفعيل الوضع الليلي'
          }
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-sm border border-[#E2E2DC] bg-white text-xs font-semibold text-[#141413] hover:border-[#141413] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            {isDarkMode ? (
              <Sun className="w-3.5 h-3.5 text-[#C8A15A]" strokeWidth={1.75} />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[#5F5F59]" strokeWidth={1.75} />
            )}
            <span>
              {isDarkMode
                ? isEn
                  ? 'Light Mode'
                  : 'الوضع النهاري'
                : isEn
                  ? 'Dark Mode'
                  : 'الوضع الليلي'}
            </span>
          </span>
          <span
            className={`w-7 h-4 rounded-full relative transition-colors shrink-0 ${
              isDarkMode ? 'bg-[#375A45]' : 'bg-[#D4D4CC]'
            }`}
            aria-hidden="true"
          >
            <span
              className={`marasi-keep-light absolute top-0.5 w-3 h-3 rounded-full bg-white shadow-xs transition-all duration-200 ${
                isDarkMode ? 'end-0.5' : 'start-0.5'
              }`}
            />
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleLanguage}
          aria-label={isEn ? 'Switch to Arabic' : 'التحويل إلى اللغة الإنجليزية'}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-sm border border-[#E2E2DC] bg-white text-xs font-semibold text-[#141413] hover:border-[#141413] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-[#5F5F59]" strokeWidth={1.75} />
            <span>{isEn ? 'Language' : 'اللغة'}</span>
          </span>
          <span>{isEn ? 'عربي' : 'EN'}</span>
        </button>

        <button
          type="button"
          onClick={() => handleAction(onOpenAdminEntry)}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-sm text-xs font-medium text-[#5F5F59] hover:text-[#141413] hover:bg-white border border-transparent hover:border-[#E2E2DC] transition-colors cursor-pointer text-start"
        >
          <Lock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
          <span className="truncate">
            {isAdmin
              ? isEn
                ? 'Admin Panel (Open)'
                : 'لوحة الإدارة (مفتوحة)'
              : isEn
                ? 'Admin Login'
                : 'دخول الإدارة'}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Compact Top Header (< lg) */}
      <header className="lg:hidden sticky top-0 z-40 h-[62px] bg-[#F8F8F6]/95 backdrop-blur-md border-b border-[#E2E2DC] px-3.5 flex items-center justify-between gap-2 no-print">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => onSetMobileOpen(true)}
            aria-label={isEn ? 'Open navigation menu' : 'فتح القائمة'}
            className="p-2 rounded-sm border border-[#E2E2DC] bg-white text-[#141413] hover:border-[#141413] transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-4 h-4" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={onNavigateHome}
            className="min-w-0 cursor-pointer hover:opacity-90 transition-opacity"
            aria-label={isEn ? settings.companyNameEn : settings.companyNameAr}
          >
            <BrandLogo
              variant="header"
              logoSrc={settings.logoImage}
              companyNameAr={settings.companyNameAr}
              companyNameEn={settings.companyNameEn}
              lang={lang}
            />
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-pressed={isDarkMode}
            aria-label={
              isDarkMode
                ? isEn
                  ? 'Switch to light mode'
                  : 'التبديل إلى الوضع النهاري'
                : isEn
                  ? 'Switch to dark mode'
                  : 'تفعيل الوضع الليلي'
            }
            className="p-2 rounded-sm border border-[#E2E2DC] bg-white text-[#141413] hover:border-[#141413] transition-colors cursor-pointer shrink-0"
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-[#C8A15A]" strokeWidth={1.75} />
            ) : (
              <Moon className="w-4 h-4" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenRfq}
            aria-label={
              isEn
                ? `Open quotation request list, ${rfqCount} items`
                : `فتح طلب عرض السعر، عدد البنود ${rfqCount}`
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#141413] text-white text-xs font-medium rounded-sm hover:bg-[#2F4838] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ClipboardList className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
            <span>{isEn ? 'RFQ' : 'الطلب'}</span>
            <span className="tabular-nums opacity-90">({rfqCount})</span>
          </button>
        </div>
      </header>

      {/* Desktop Fixed Start-Side Tree Sidebar (Right in Arabic RTL, Left in English LTR) */}
      <aside
        className="hidden lg:block fixed top-0 start-0 bottom-0 w-[272px] border-e border-[#E2E2DC] z-30 no-print"
        aria-label={isEn ? 'Sidebar navigation' : 'القائمة الجانبية'}
      >
        {navContent}
      </aside>

      {/* Mobile Slide-In Drawer */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 no-print" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#141413]/45 backdrop-blur-[1px]"
            onClick={closeMobile}
            aria-hidden="true"
          />
          <aside className="fixed top-0 start-0 bottom-0 w-[280px] max-w-[84vw] border-e border-[#E2E2DC] shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}

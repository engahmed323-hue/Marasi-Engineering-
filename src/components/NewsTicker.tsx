import { ChevronLeft, ChevronRight, Megaphone } from 'lucide-react';
import { AnnouncementItem, Language } from '../types/store';
import { getAnnouncementCategoryLabel } from '../utils/announcements';

interface NewsTickerProps {
  lang: Language;
  announcements: AnnouncementItem[];
  onOpenAnnouncements: () => void;
}

export function NewsTicker({ lang, announcements, onOpenAnnouncements }: NewsTickerProps) {
  const isEn = lang === 'en';
  const activeItems = [...announcements]
    .filter((a) => a.active && (isEn ? a.titleEn.trim() || a.titleAr.trim() : a.titleAr.trim()))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  if (activeItems.length === 0) return null;

  const ViewArrow = isEn ? ChevronRight : ChevronLeft;
  const durationSec = Math.max(22, activeItems.length * 14);

  const renderItemGroup = (keyPrefix: string) => (
    <div className="flex items-center shrink-0 min-w-max" dir={isEn ? 'ltr' : 'rtl'}>
      {activeItems.map((item) => {
        const title = isEn ? item.titleEn.trim() || item.titleAr.trim() : item.titleAr.trim();
        const label = getAnnouncementCategoryLabel(item.category, lang);
        return (
          <span
            key={`${keyPrefix}-${item.id}`}
            className="inline-flex items-center gap-2.5 whitespace-nowrap px-6 text-xs text-[#F8F8F6]/90"
          >
            <span className="text-[10.5px] font-semibold text-[#C5D5CA] border border-white/15 bg-white/5 px-2 py-0.5 rounded-sm">
              {label}
            </span>
            <span className="font-medium">{title}</span>
            <span className="text-white/25 mx-1" aria-hidden="true">
              •
            </span>
          </span>
        );
      })}
    </div>
  );

  return (
    <div
      data-marasi-ticker="true"
      className="no-print bg-[#141413] text-[#F8F8F6] border-b border-white/10 h-10 flex items-center overflow-hidden select-none"
      role="region"
      aria-label={isEn ? 'Latest news and announcements' : 'شريط الأخبار والأحداث'}
    >
      <button
        type="button"
        onClick={onOpenAnnouncements}
        className="h-full px-3.5 sm:px-4 bg-[#2F4838] hover:bg-[#24382B] transition-colors flex items-center gap-2 text-[11.5px] font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer border-e border-white/10"
      >
        <Megaphone className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
        <span>{isEn ? 'Latest Events' : 'أحدث الأخبار'}</span>
      </button>

      <button
        type="button"
        dir="ltr"
        onClick={onOpenAnnouncements}
        aria-label={isEn ? 'View all news and events' : 'عرض جميع الأخبار والأحداث'}
        className="group flex-1 h-full overflow-hidden flex items-center justify-start cursor-pointer text-start focus-visible:outline-white"
      >
        <div
          dir="ltr"
          className={`flex w-max items-center shrink-0 will-change-transform group-hover:[animation-play-state:paused] ${
            isEn ? 'marasi-ticker-ltr' : 'marasi-ticker-rtl'
          }`}
          style={{ animationDuration: `${durationSec}s` }}
        >
          {renderItemGroup('a')}
          {renderItemGroup('b')}
        </div>
      </button>

      <button
        type="button"
        onClick={onOpenAnnouncements}
        className="hidden sm:inline-flex h-full px-3.5 items-center gap-1 text-[11px] font-medium text-[#C5D5CA] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer border-s border-white/10"
      >
        <span>{isEn ? 'View all' : 'عرض الكل'}</span>
        <ViewArrow className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
      </button>
    </div>
  );
}

import { useState } from 'react';
import { Calendar, Megaphone, X } from 'lucide-react';
import { AnnouncementCategory, AnnouncementItem, Language } from '../types/store';
import {
  ANNOUNCEMENT_CATEGORIES,
  getAnnouncementCategoryLabel,
  getAnnouncementCategoryStyle,
} from '../utils/announcements';
import { formatArabicDate } from '../utils/rfqLogic';

interface AnnouncementsSectionProps {
  lang: Language;
  announcements: AnnouncementItem[];
  isAdmin: boolean;
  onOpenAdmin: () => void;
}

export function AnnouncementsSection({
  lang,
  announcements,
  isAdmin,
  onOpenAdmin,
}: AnnouncementsSectionProps) {
  const isEn = lang === 'en';
  const [filter, setFilter] = useState<'all' | AnnouncementCategory>('all');
  const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);

  const activeItems = [...announcements]
    .filter((a) => a.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const visibleItems = activeItems.filter((a) =>
    filter === 'all' ? true : a.category === filter
  );

  return (
    <section id="announcements" className="py-10 lg:py-14 min-h-[75vh]">
      <div className="max-w-[1040px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 pb-6 border-b border-[#E2E2DC]">
          <div>
            <p className="text-xs font-medium text-[#5F5F59] mb-1.5 inline-flex items-center gap-1.5">
              <Megaphone className="w-3.5 h-3.5 text-[#2F4838]" strokeWidth={1.75} />
              <span>{isEn ? 'Updates & Occasions' : 'التحديثات والمناسبات'}</span>
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#141413] leading-tight">
              {isEn ? 'News, Offers & Events' : 'الأحداث والأخبار والعروض'}
            </h1>
            <p className="text-sm text-[#5F5F59] mt-2 max-w-[60ch] leading-relaxed">
              {isEn
                ? 'Stay updated with important announcements, seasonal greetings, special offers, and newly added services and spare parts.'
                : 'تابع أحدث الأخبار الهامة، التهاني بالمناسبات، العروض الجديدة، والبنود المضافة حديثاً إلى كتالوج مراسي.'}
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-4 py-2 bg-[#2F4838] text-white text-xs font-medium rounded-sm hover:bg-[#24382B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isEn ? 'Manage Events' : 'إدارة الأخبار والأحداث'}
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-7">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === 'all'
                ? 'bg-[#141413] text-white'
                : 'text-[#5F5F59] hover:text-[#141413] hover:bg-[#EFEFEC]'
            }`}
          >
            {isEn ? `All (${activeItems.length})` : `جميع الأحداث (${activeItems.length})`}
          </button>
          {ANNOUNCEMENT_CATEGORIES.map((cat) => {
            const count = activeItems.filter((a) => a.category === cat).length;
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#141413] text-white'
                    : 'text-[#5F5F59] hover:text-[#141413] hover:bg-[#EFEFEC]'
                }`}
              >
                {getAnnouncementCategoryLabel(cat, lang)} ({count})
              </button>
            );
          })}
        </div>

        {/* Announcements List */}
        {visibleItems.length === 0 ? (
          <div className="py-16 px-6 text-center border border-[#E2E2DC] bg-white rounded-sm">
            <Megaphone
              className="w-7 h-7 mx-auto mb-3 text-[#8E8D87]"
              strokeWidth={1.5}
            />
            <p className="font-display text-xl font-bold text-[#141413] mb-1.5">
              {isEn ? 'No events in this category yet' : 'لا توجد أحداث منشورة في هذا التصنيف حالياً'}
            </p>
            <p className="text-xs sm:text-sm text-[#5F5F59]">
              {isEn
                ? 'Check back soon for new updates, offers, and newly added items.'
                : 'تابعنا قريباً للاطلاع على أحدث العروض والأخبار والبنود الجديدة.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visibleItems.map((item) => {
              const title = isEn ? item.titleEn.trim() || item.titleAr : item.titleAr;
              const body = isEn ? item.bodyEn.trim() || item.bodyAr : item.bodyAr;
              const catLabel = getAnnouncementCategoryLabel(item.category, lang);
              const catStyle = getAnnouncementCategoryStyle(item.category);

              return (
                <article
                  key={item.id}
                  className="bg-white border border-[#E2E2DC] rounded-sm overflow-hidden flex flex-col transition-colors hover:border-[#141413]/30"
                >
                  {item.image && (
                    <button
                      type="button"
                      onClick={() => setLightbox({ src: item.image!, title })}
                      aria-label={isEn ? `Zoom image: ${title}` : `تكبير صورة: ${title}`}
                      className="block w-full aspect-[16/9] bg-[#F2F2EE] border-b border-[#E2E2DC] overflow-hidden cursor-zoom-in group"
                    >
                      <img
                        src={item.image}
                        alt={title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>
                  )}

                  <div className="p-6 flex flex-col gap-3 flex-1">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold border rounded-sm ${catStyle}`}
                      >
                        {catLabel}
                      </span>
                      {item.publishedAt && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-[#5F5F59] tabular-nums">
                          <Calendar className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                          <span>{formatArabicDate(item.publishedAt, lang)}</span>
                        </span>
                      )}
                    </div>

                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#141413] leading-snug">
                      {title}
                    </h2>

                    {body && (
                      <p className="text-sm text-[#5F5F59] leading-[1.85] whitespace-pre-line">
                        {body}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            aria-label={isEn ? 'Close image preview' : 'إغلاق معاينة الصورة'}
            className="fixed top-4 end-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl max-h-[88vh] flex flex-col items-center gap-3"
          >
            <img
              src={lightbox.src}
              alt={lightbox.title}
              className="max-w-full max-h-[80vh] object-contain rounded-sm shadow-2xl"
            />
            <p className="text-sm font-medium text-white text-center">{lightbox.title}</p>
          </div>
        </div>
      )}
    </section>
  );
}

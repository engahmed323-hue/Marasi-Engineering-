import { ArrowDown, ArrowUp, Cloud, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { AnnouncementCategory, AnnouncementItem, Language } from '../../types/store';
import { ANNOUNCEMENT_CATEGORIES, getAnnouncementCategoryLabel } from '../../utils/announcements';
import { reorderList } from '../../utils/rfqLogic';

interface AdminAnnouncementsTabProps {
  lang: Language;
  announcements: AnnouncementItem[];
  isCloudAdmin: boolean;
  isPublishingAnnouncements: boolean;
  onPublishAnnouncements: () => Promise<void>;
  onSaveAnnouncements: (next: AnnouncementItem[]) => void;
  onNotify: (msg: string) => void;
}

export function AdminAnnouncementsTab({
  lang,
  announcements,
  isCloudAdmin,
  isPublishingAnnouncements,
  onPublishAnnouncements,
  onSaveAnnouncements,
  onNotify,
}: AdminAnnouncementsTabProps) {
  const isEn = lang === 'en';
  const sorted = [...announcements].sort((a, b) => a.sortOrder - b.sortOrder);

  const handleAdd = () => {
    const next: AnnouncementItem = {
      id: `news-${Date.now()}`,
      titleAr: 'خبر أو عرض جديد من مراسي',
      titleEn: 'New announcement from Marasi',
      bodyAr: '',
      bodyEn: '',
      category: 'news',
      publishedAt: new Date().toISOString().slice(0, 10),
      active: true,
      sortOrder: 1,
    };
    const updated = [next, ...sorted].map((item, idx) => ({ ...item, sortOrder: idx + 1 }));
    onSaveAnnouncements(updated);
    onNotify(isEn ? 'New event added to drafts.' : 'تمت إضافة حدث جديد — لا تنس الضغط على نشر.');
  };

  const handleUpdate = (id: string, patch: Partial<AnnouncementItem>) => {
    onSaveAnnouncements(sorted.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const reordered = reorderList(sorted, index, index + delta).map((item, idx) => ({
      ...item,
      sortOrder: idx + 1,
    }));
    onSaveAnnouncements(reordered);
  };

  const handleDelete = (id: string) => {
    const remaining = sorted
      .filter((a) => a.id !== id)
      .map((item, idx) => ({ ...item, sortOrder: idx + 1 }));
    onSaveAnnouncements(remaining);
  };

  return (
    <div className="space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E2E2DC] pb-3">
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#141413] text-white font-medium rounded-sm hover:bg-[#2F4838] whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{isEn ? 'Add Event / News' : 'إضافة خبر أو حدث'}</span>
        </button>

        <button
          type="button"
          disabled={!isCloudAdmin || isPublishingAnnouncements}
          onClick={() => void onPublishAnnouncements()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#2F4838] text-white font-medium rounded-sm hover:bg-[#24382B] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
        >
          <Cloud className="w-3.5 h-3.5" />
          <span>
            {isPublishingAnnouncements
              ? isEn
                ? 'Publishing...'
                : 'جارٍ النشر...'
              : isEn
                ? 'Publish Events to All Apps'
                : 'نشر الأخبار والأحداث للجميع'}
          </span>
        </button>
      </div>

      {!isCloudAdmin && (
        <p className="text-[11px] text-[#5F5F59] leading-relaxed bg-[#F2F2EE] border border-[#E2E2DC] rounded-sm px-3.5 py-2">
          {isEn
            ? 'Connect Google above to publish news ticker items, greetings, and offers to all customer browsers and mobile apps.'
            : 'اربط حساب جوجل بالأعلى لنشر الأخبار والتهاني والعروض الجديدة لتظهر فوراً في الشريط المتحرك وتطبيقات العملاء.'}
        </p>
      )}

      {sorted.length === 0 ? (
        <div className="bg-white border border-[#E2E2DC] rounded-sm p-8 text-center text-[#5F5F59]">
          {isEn
            ? 'No events yet. Click "Add Event / News" to show items in the ticker.'
            : 'لا توجد أخبار أو أحداث حالياً. اضغط «إضافة خبر أو حدث» لعرضها في الشريط المتحرك.'}
        </div>
      ) : (
        <div className="space-y-3.5">
          {sorted.map((item, idx) => (
            <div
              key={item.id}
              className={`bg-white border rounded-sm p-4 space-y-3 transition-colors ${
                item.active ? 'border-[#E2E2DC]' : 'border-[#E2E2DC] opacity-75'
              }`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2">
                  <label className="block text-[#5F5F59] mb-1">
                    {isEn ? 'Ticker Title (Arabic)' : 'عنوان الخبر في الشريط (عربي)'}
                  </label>
                  <input
                    type="text"
                    value={item.titleAr}
                    onChange={(e) => handleUpdate(item.id, { titleAr: e.target.value })}
                    className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-[#5F5F59] mb-1">
                    {isEn ? 'Category' : 'التصنيف'}
                  </label>
                  <select
                    value={item.category}
                    onChange={(e) =>
                      handleUpdate(item.id, { category: e.target.value as AnnouncementCategory })
                    }
                    className="w-full h-9 px-2 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
                  >
                    {ANNOUNCEMENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {getAnnouncementCategoryLabel(cat, lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[#5F5F59] mb-1">
                    {isEn ? 'Ticker Title (English - optional)' : 'عنوان الخبر (إنجليزي - اختياري)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={item.titleEn}
                    onChange={(e) => handleUpdate(item.id, { titleEn: e.target.value })}
                    className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-[#5F5F59] mb-1">
                    {isEn ? 'Date' : 'التاريخ'}
                  </label>
                  <input
                    type="date"
                    dir="ltr"
                    value={item.publishedAt}
                    onChange={(e) => handleUpdate(item.id, { publishedAt: e.target.value })}
                    className="w-full h-9 px-2 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm tabular-nums"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[#5F5F59] mb-1">
                    {isEn ? 'Details (Arabic - shown on Events page)' : 'التفاصيل الكاملة (عربي - تظهر داخل صفحة الأحداث)'}
                  </label>
                  <textarea
                    rows={2}
                    value={item.bodyAr}
                    onChange={(e) => handleUpdate(item.id, { bodyAr: e.target.value })}
                    className="w-full p-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[#5F5F59] mb-1">
                    {isEn ? 'Details (English - optional)' : 'التفاصيل (إنجليزي - اختياري)'}
                  </label>
                  <textarea
                    rows={2}
                    dir="ltr"
                    value={item.bodyEn}
                    onChange={(e) => handleUpdate(item.id, { bodyEn: e.target.value })}
                    className="w-full p-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
                  />
                </div>
              </div>

              <div className="pt-2.5 border-t border-[#E2E2DC] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdate(item.id, { active: !item.active })}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border font-medium cursor-pointer ${
                    item.active
                      ? 'border-[#2F4838]/30 bg-[#2F4838]/10 text-[#2F4838]'
                      : 'border-[#E2E2DC] bg-[#F8F8F6] text-[#5F5F59]'
                  }`}
                >
                  {item.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>
                    {item.active
                      ? isEn
                        ? 'Visible in ticker'
                        : 'ظاهر في الشريط'
                      : isEn
                        ? 'Hidden'
                        : 'مخفي'}
                  </span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label={isEn ? 'Move up' : 'تحريك لأعلى'}
                    className="w-8 h-8 border border-[#E2E2DC] rounded-sm flex items-center justify-center text-[#141413] hover:bg-[#EFEFEC] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sorted.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label={isEn ? 'Move down' : 'تحريك لأسفل'}
                    className="w-8 h-8 border border-[#E2E2DC] rounded-sm flex items-center justify-center text-[#141413] hover:bg-[#EFEFEC] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label={isEn ? 'Delete event' : 'حذف الخبر'}
                    className="w-8 h-8 border border-[#E2E2DC] rounded-sm flex items-center justify-center text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

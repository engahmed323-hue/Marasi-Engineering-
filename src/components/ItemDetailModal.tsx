import { useEffect, useState } from 'react';
import { Minus, Plus, X, ZoomIn, ZoomOut } from 'lucide-react';
import { CatalogItem, Language } from '../types/store';
import { SafeImage } from './SafeImage';

interface ItemDetailModalProps {
  lang: Language;
  item: CatalogItem | null;
  categoryName: string;
  onClose: () => void;
  onAddToRfq: (payload: {
    item: CatalogItem;
    unit: string;
    quantity: number;
    notes: string;
  }) => void;
}

const UNIT_PRESETS_AR = ['عدد', 'طقم', 'عملية', 'متر', 'لتر', 'كجم', 'جركن', 'برميل', 'كرتونة', 'زيارة'];
const UNIT_PRESETS_EN = ['Unit', 'Set', 'Job', 'Meter', 'Liter', 'Kg', 'Canister', 'Barrel', 'Box', 'Visit'];

export function ItemDetailModal({
  lang,
  item,
  categoryName,
  onClose,
  onAddToRfq,
}: ItemDetailModalProps) {
  const isEn = lang === 'en';
  const [unit, setUnit] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    if (item) {
      setUnit(isEn ? item.unitEn : item.unitAr);
      setQuantity(1);
      setNotes('');
      setIsZoomed(false);
    }
  }, [item, isEn]);

  if (!item) return null;

  const title = isEn ? item.nameEn : item.nameAr;
  const description = isEn ? item.descriptionEn : item.descriptionAr;
  const noteHint = isEn ? item.notesEn : item.notesAr;
  const presets = isEn ? UNIT_PRESETS_EN : UNIT_PRESETS_AR;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddToRfq({
      item,
      unit: unit.trim() || (isEn ? item.unitEn : item.unitAr),
      quantity: Math.max(1, quantity),
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 bg-[#141413]/58 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-detail-title"
      onClick={onClose}
    >
      <div
        className="relative w-full h-full sm:h-auto sm:max-h-[90vh] max-w-[1000px] bg-[#F8F8F6] sm:rounded-sm overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={isEn ? 'Close item details' : 'إغلاق نافذة تفاصيل البند'}
          className={`fixed sm:absolute top-4 z-20 w-10 h-10 bg-white/95 border border-[#E2E2DC] rounded-sm flex items-center justify-center text-[#141413] hover:bg-[#141413] hover:text-white transition-colors cursor-pointer ${
            isEn ? 'right-4' : 'left-4'
          }`}
        >
          <X className="w-4 h-4" strokeWidth={1.75} />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Interactive Zoomable Image Preview */}
          <div className="lg:col-span-6 bg-[#F2F2EE] relative overflow-hidden">
            <div className="w-full aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[480px] overflow-hidden relative">
              <div
                className={`w-full h-full transition-transform duration-300 ease-out cursor-zoom-in ${
                  isZoomed ? 'scale-[1.75] cursor-zoom-out' : 'scale-100'
                }`}
                onClick={() => setIsZoomed((z) => !z)}
              >
                <SafeImage
                  src={item.image}
                  alt={title}
                  fallbackLabel={title}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>

              <button
                type="button"
                onClick={() => setIsZoomed((z) => !z)}
                aria-label={isZoomed ? (isEn ? 'Reset zoom' : 'إعادة التصغير') : (isEn ? 'Zoom image' : 'تكبير الصورة')}
                className={`absolute bottom-4 px-3 py-2 bg-white/95 border border-[#E2E2DC] rounded-sm text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                  isEn ? 'left-4' : 'right-4'
                }`}
              >
                {isZoomed ? (
                  <>
                    <ZoomOut className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Zoom out' : 'تصغير'}</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Zoom preview' : 'تكبير للمعاينة'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Contiguous Details & Add-to-RFQ Module */}
          <form onSubmit={handleSubmit} className="lg:col-span-6 p-6 sm:p-8 flex flex-col">
            <div className="flex items-center gap-2 text-xs text-[#5F5F59] mb-2">
              <span>{categoryName}</span>
              {noteHint && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{noteHint}</span>
                </>
              )}
            </div>

            <h2
              id="item-detail-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#141413] leading-tight mb-2"
            >
              {title}
            </h2>

            {item.techTermEn && (
              <p
                className="text-xs font-semibold text-[#2F4838] mb-5 pb-4 border-b border-[#E2E2DC]"
                dir="ltr"
                style={{ textAlign: isEn ? 'left' : 'right' }}
              >
                {item.techTermEn}
              </p>
            )}

            <p className="text-sm text-[#5F5F59] leading-[1.85] mb-6">{description}</p>

            {/* Unit Selection */}
            <div className="mb-5">
              <label htmlFor="item-unit-input" className="block text-xs font-semibold text-[#141413] mb-1.5">
                {isEn ? 'Unit of Measure' : 'الوحدة'}
              </label>
              <input
                id="item-unit-input"
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                list="marasi-unit-presets"
                className="w-full h-10 px-3 bg-white border border-[#E2E2DC] rounded-sm text-sm text-[#141413] focus:border-[#2F4838]"
              />
              <datalist id="marasi-unit-presets">
                {presets.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </div>

            {/* Technical Notes */}
            <div className="mb-6">
              <label htmlFor="item-notes-input" className="block text-xs font-semibold text-[#141413] mb-1.5">
                {isEn ? 'Specifications / Dimensions (Optional)' : 'مواصفات أو مقاسات إضافية (اختياري)'}
              </label>
              <input
                id="item-notes-input"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  isEn
                    ? 'e.g. DN100 PN16, material grade, model...'
                    : 'مثال: مقاس 4 بوصة / ضغط 16 بار / طراز المعدة...'
                }
                className="w-full h-10 px-3 bg-white border border-[#E2E2DC] rounded-sm text-sm text-[#141413] focus:border-[#2F4838]"
              />
            </div>

            {/* Quantity & Submit CTA */}
            <div className="mt-auto pt-4 border-t border-[#E2E2DC] flex items-stretch gap-3">
              <div
                className="inline-flex items-center border border-[#E2E2DC] bg-white rounded-sm h-12 shrink-0"
                aria-label={isEn ? 'Quantity' : 'تحديد الكمية'}
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label={isEn ? 'Decrease quantity' : 'إنقاص الكمية'}
                  className="w-10 h-full flex items-center justify-center text-[#141413] hover:bg-[#EFEFEC] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setQuantity(Number.isFinite(val) && val > 0 ? val : 1);
                  }}
                  aria-label={isEn ? 'Quantity value' : 'قيمة الكمية'}
                  className="w-12 h-full text-center text-sm font-semibold tabular-nums text-[#141413] border-0 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label={isEn ? 'Increase quantity' : 'زيادة الكمية'}
                  className="w-10 h-full flex items-center justify-center text-[#141413] hover:bg-[#EFEFEC] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="submit"
                className="flex-1 h-12 px-5 bg-[#141413] text-white text-sm font-medium rounded-sm hover:bg-[#2F4838] transition-colors whitespace-nowrap cursor-pointer"
              >
                {isEn ? 'Add to Quotation Request' : 'إضافة إلى طلب عرض السعر'}
              </button>
            </div>
            <p className="text-[11px] text-[#5F5F59] mt-3">
              {isEn
                ? 'Unit pricing is determined exclusively by management on the official A4 quotation.'
                : 'يتم تحديد عمود السعر بواسطة الإدارة فقط عند إصدار عرض السعر الرسمي بمقاس A4.'}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Language } from '../types/store';

interface CustomItemModalProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
  onAddCustom: (payload: {
    description: string;
    unit: string;
    quantity: number;
    notes: string;
  }) => void;
}

export function CustomItemModal({
  lang,
  isOpen,
  onClose,
  onAddCustom,
}: CustomItemModalProps) {
  const isEn = lang === 'en';
  const [description, setDescription] = useState('');
  const [unit, setUnit] = useState(isEn ? 'Unit' : 'عدد');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDescription('');
      setUnit(isEn ? 'Unit' : 'عدد');
      setQuantity(1);
      setNotes('');
      setError('');
    }
  }, [isOpen, isEn]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 3) {
      setError(
        isEn
          ? 'Please describe the requested service or part.'
          : 'يرجى كتابة توصيف واضح للبند أو الخدمة المطلوبة.'
      );
      return;
    }
    if (!unit.trim()) {
      setError(isEn ? 'Please enter a unit.' : 'يرجى إدخال الوحدة.');
      return;
    }
    onAddCustom({
      description: description.trim(),
      unit: unit.trim(),
      quantity: Math.max(1, quantity),
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141413]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-item-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] bg-[#F8F8F6] rounded-sm shadow-2xl p-6 sm:p-7 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={isEn ? 'Close custom item modal' : 'إغلاق نافذة البند المخصص'}
          className={`absolute top-4 w-9 h-9 flex items-center justify-center text-[#5F5F59] hover:text-[#141413] cursor-pointer ${
            isEn ? 'right-4' : 'left-4'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-[#2F4838] mb-2">
          <Plus className="w-4 h-4" strokeWidth={2} />
          <span className="text-xs font-semibold">
            {isEn ? 'Custom RFQ Line Item' : 'بند مخصص غير مدرج'}
          </span>
        </div>

        <h2
          id="custom-item-title"
          className="font-display text-2xl font-bold text-[#141413] mb-2"
        >
          {isEn ? 'Add a custom item' : 'إضافة بند مخصص لطلب السعر'}
        </h2>
        <p className="text-xs text-[#5F5F59] leading-relaxed mb-5">
          {isEn
            ? 'Specify any unlisted maintenance work or spare part to be priced by our team.'
            : 'أدخل توصيف أي خدمة صيانة أو قطعة غيار غير موجودة بالقائمة لإدراجها ضمن طلب عرض السعر.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="custom-desc" className="block text-xs font-semibold text-[#141413] mb-1.5">
              {isEn ? 'Description *' : 'توصيف البند *'}
            </label>
            <textarea
              id="custom-desc"
              rows={3}
              autoFocus
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (error) setError('');
              }}
              placeholder={
                isEn
                  ? 'e.g. Overhaul of DN150 Globe Valve including new seat & packing...'
                  : 'مثال: صيانة وتجليخ بلف جلوب مقاس 6 بوصة مع استبدال الجوانات...'
              }
              className="w-full p-3 bg-white border border-[#E2E2DC] rounded-sm text-sm focus:border-[#2F4838]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="custom-unit" className="block text-xs font-semibold text-[#141413] mb-1.5">
                {isEn ? 'Unit *' : 'الوحدة *'}
              </label>
              <input
                id="custom-unit"
                type="text"
                value={unit}
                onChange={(e) => {
                  setUnit(e.target.value);
                  if (error) setError('');
                }}
                placeholder={isEn ? 'Unit / Set / Job' : 'عدد / طقم / عملية'}
                className="w-full h-10 px-3 bg-white border border-[#E2E2DC] rounded-sm text-sm focus:border-[#2F4838]"
              />
            </div>

            <div>
              <label htmlFor="custom-qty" className="block text-xs font-semibold text-[#141413] mb-1.5">
                {isEn ? 'Quantity *' : 'الكمية *'}
              </label>
              <input
                id="custom-qty"
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setQuantity(Number.isFinite(val) && val > 0 ? val : 1);
                }}
                className="w-full h-10 px-3 bg-white border border-[#E2E2DC] rounded-sm text-sm tabular-nums focus:border-[#2F4838]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="custom-notes" className="block text-xs font-semibold text-[#141413] mb-1.5">
              {isEn ? 'Technical Notes (Optional)' : 'ملاحظات فنية (اختياري)'}
            </label>
            <input
              id="custom-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isEn ? 'Brand, pressure class, drawings ref...' : 'مقاس، ضغط تشغيل، أو رقم مرجع...'}
              className="w-full h-10 px-3 bg-white border border-[#E2E2DC] rounded-sm text-sm focus:border-[#2F4838]"
            />
          </div>

          {error && <p className="text-xs text-[#991B1B]">{error}</p>}

          <button
            type="submit"
            className="w-full h-11 bg-[#141413] text-white text-sm font-medium rounded-sm hover:bg-[#2F4838] transition-colors cursor-pointer"
          >
            {isEn ? 'Add to RFQ List' : 'إضافة البند إلى الطلب'}
          </button>
        </form>
      </div>
    </div>
  );
}

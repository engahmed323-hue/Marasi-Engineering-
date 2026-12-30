import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileDown,
  MessageCircle,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { buildQuoteWhatsAppMessage, buildWhatsAppUrl, formatArabicDate } from '../utils/rfqLogic';
import {
  CompanySettings,
  CustomerInfo,
  Language,
  RfqLineItem,
  RfqQuoteRecord,
} from '../types/store';

type DrawerView = 'list' | 'form' | 'confirmation' | 'history';

interface RfqDrawerProps {
  lang: Language;
  isOpen: boolean;
  items: RfqLineItem[];
  quotes: RfqQuoteRecord[];
  settings: CompanySettings;
  onClose: () => void;
  onUpdateQuantity: (id: string, qty: number) => void;
  onUpdateUnit: (id: string, unit: string) => void;
  onRemoveItem: (id: string) => void;
  onOpenCustomItem: () => void;
  onSubmitRfq: (customer: CustomerInfo) => RfqQuoteRecord;
  onOpenPdfPreview: (quote: RfqQuoteRecord) => void;
  lastSubmitSyncState?: 'idle' | 'syncing' | 'synced' | 'offline';
}

const EMPTY_CUSTOMER: CustomerInfo = {
  companyName: '',
  contactName: '',
  phone: '',
  email: '',
  address: '',
  notes: '',
};

export function RfqDrawer({
  lang,
  isOpen,
  items,
  quotes,
  settings,
  onClose,
  onUpdateQuantity,
  onUpdateUnit,
  onRemoveItem,
  onOpenCustomItem,
  onSubmitRfq,
  onOpenPdfPreview,
  lastSubmitSyncState = 'idle',
}: RfqDrawerProps) {
  const isEn = lang === 'en';
  const BackArrow = isEn ? ArrowLeft : ArrowRight;

  const [view, setView] = useState<DrawerView>('list');
  const [customer, setCustomer] = useState<CustomerInfo>(EMPTY_CUSTOMER);
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerInfo, string>>>({});
  const [confirmedQuote, setConfirmedQuote] = useState<RfqQuoteRecord | null>(null);

  useEffect(() => {
    if (isOpen && view === 'confirmation' && !confirmedQuote) {
      setView('list');
    }
  }, [isOpen, view, confirmedQuote]);

  if (!isOpen) return null;

  const handleClose = () => {
    onClose();
    if (view === 'confirmation') {
      window.setTimeout(() => setView('list'), 200);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof CustomerInfo, string>> = {};
    if (customer.contactName.trim().length < 2 && customer.companyName.trim().length < 2) {
      nextErrors.contactName = isEn
        ? 'Please enter your name or company name.'
        : 'يرجى إدخال اسم المسؤول أو اسم الشركة / الجهة.';
    }
    const phoneDigits = customer.phone.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      nextErrors.phone = isEn
        ? 'Please enter a valid phone number.'
        : 'يرجى إدخال رقم هاتف صحيح للتواصل.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const record = onSubmitRfq(customer);
    setConfirmedQuote(record);
    setCustomer(EMPTY_CUSTOMER);
    setView('confirmation');
  };

  const updateField = <K extends keyof CustomerInfo>(key: K, value: string) => {
    setCustomer((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const confirmedWaUrl =
    confirmedQuote && settings.whatsappNumber
      ? buildWhatsAppUrl(
          settings.whatsappNumber,
          buildQuoteWhatsAppMessage(confirmedQuote, settings, lang)
        )
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141413]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Quotation Request (RFQ)' : 'طلب عرض السعر'}
      onClick={handleClose}
    >
      <div
        className="w-full max-w-[490px] h-full bg-[#F8F8F6] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 h-16 bg-white border-b border-[#E2E2DC] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {view === 'form' && (
              <button
                type="button"
                onClick={() => setView('list')}
                aria-label={isEn ? 'Back to RFQ items' : 'العودة لقائمة البنود'}
                className="w-8 h-8 flex items-center justify-center text-[#5F5F59] hover:text-[#141413] cursor-pointer"
              >
                <BackArrow className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#141413] truncate">
              {view === 'list' && (isEn ? 'RFQ List' : 'طلب عرض السعر')}
              {view === 'form' && (isEn ? 'Client Details' : 'بيانات العميل وإرسال الطلب')}
              {view === 'confirmation' && (isEn ? 'Request Recorded' : 'تم تسجيل الطلب')}
              {view === 'history' && (isEn ? 'Submitted Requests' : 'الطلبات السابقة')}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={isEn ? 'Close RFQ drawer' : 'إغلاق نافذة طلب السعر'}
            className="w-9 h-9 flex items-center justify-center text-[#5F5F59] hover:text-[#141413] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Sub-Tabs */}
        {(view === 'list' || view === 'history') && (
          <div className="px-6 py-2.5 bg-white border-b border-[#E2E2DC] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setView('list')}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                  view === 'list'
                    ? 'bg-[#141413] text-white'
                    : 'text-[#5F5F59] hover:text-[#141413] hover:bg-[#EFEFEC]'
                }`}
              >
                {isEn ? `Current (${items.length})` : `البنود الحالية (${items.length})`}
              </button>
              {quotes.length > 0 && (
                <button
                  type="button"
                  onClick={() => setView('history')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                    view === 'history'
                      ? 'bg-[#141413] text-white'
                      : 'text-[#5F5F59] hover:text-[#141413] hover:bg-[#EFEFEC]'
                  }`}
                >
                  {isEn ? `History (${quotes.length})` : `السجل (${quotes.length})`}
                </button>
              )}
            </div>

            {view === 'list' && (
              <button
                type="button"
                onClick={onOpenCustomItem}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2F4838] hover:underline whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isEn ? 'Custom item' : 'بند مخصص'}</span>
              </button>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {view === 'list' && (
            <>
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-14">
                  <ClipboardList className="w-10 h-10 text-[#8E8D87] mb-4" strokeWidth={1.25} />
                  <p className="font-display text-2xl font-bold text-[#141413] mb-2">
                    {isEn ? 'Your RFQ list is empty' : 'قائمة طلب السعر فارغة حالياً'}
                  </p>
                  <p className="text-sm text-[#5F5F59] max-w-[32ch] mb-6 leading-relaxed">
                    {isEn
                      ? 'Select services or supplies from the departments, or add a custom item directly.'
                      : 'اختر الخدمات أو التوريدات من الأقسام، أو أضف بنداً مخصصاً غير مدرج مباشرة.'}
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-5 py-2.5 bg-[#141413] text-white text-sm font-medium rounded-sm hover:bg-[#2F4838] transition-colors cursor-pointer"
                    >
                      {isEn ? 'Browse Departments' : 'تصفح الأقسام'}
                    </button>
                    <button
                      type="button"
                      onClick={onOpenCustomItem}
                      className="px-5 py-2.5 bg-white border border-[#E2E2DC] text-[#141413] text-sm font-medium rounded-sm hover:border-[#141413] transition-colors cursor-pointer"
                    >
                      {isEn ? 'Add Custom Item' : 'إضافة بند مخصص'}
                    </button>
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-[#E2E2DC]">
                  {items.map((item, idx) => (
                    <li key={item.id} className="py-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-[11px] text-[#5F5F59] mb-0.5">
                            <span className="tabular-nums font-semibold">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            {item.isCustom && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#2F4838] font-medium">
                                  {isEn ? 'Custom item' : 'بند مخصص'}
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="text-sm font-semibold text-[#141413] leading-snug">
                            {item.description}
                          </h3>
                          {item.techTermEn && (
                            <p className="text-[11px] text-[#5F5F59] mt-0.5" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                              {item.techTermEn}
                            </p>
                          )}
                          {item.notes && (
                            <p className="text-[11px] text-[#5F5F59] mt-1">{item.notes}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={isEn ? `Remove ${item.description}` : `حذف ${item.description}`}
                          className="text-[#8E8D87] hover:text-[#991B1B] transition-colors shrink-0 cursor-pointer p-1"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.6} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-2">
                          <label htmlFor={`unit-${item.id}`} className="text-[11px] text-[#5F5F59]">
                            {isEn ? 'Unit:' : 'الوحدة:'}
                          </label>
                          <input
                            id={`unit-${item.id}`}
                            type="text"
                            value={item.unit}
                            onChange={(e) => onUpdateUnit(item.id, e.target.value)}
                            className="w-24 h-8 px-2 bg-white border border-[#E2E2DC] rounded-sm text-xs text-[#141413] focus:border-[#2F4838]"
                          />
                        </div>

                        <div className="inline-flex items-center border border-[#E2E2DC] bg-white rounded-sm h-8">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            aria-label={isEn ? 'Decrease quantity' : 'إنقاص الكمية'}
                            className="w-7 h-full flex items-center justify-center text-[#141413] hover:bg-[#EFEFEC] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                            aria-label={isEn ? 'Increase quantity' : 'زيادة الكمية'}
                            className="w-7 h-full flex items-center justify-center text-[#141413] hover:bg-[#EFEFEC] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {view === 'form' && (
            <form id="rfq-submit-form" onSubmit={handleSubmit} noValidate className="space-y-4">
              <p className="text-xs text-[#5F5F59] leading-relaxed pb-3 border-b border-[#E2E2DC]">
                {isEn
                  ? 'Enter your details to generate an official A4 RFQ document. Pricing will be left blank for management review.'
                  : 'أدخل بيانات التواصل لإصدار طلب عرض سعر رسمي بصيغة A4. يظل عمود السعر فارغاً لحين تسعيره من الإدارة.'}
              </p>

              <div>
                <label htmlFor="rfq-company" className="block text-xs font-semibold text-[#141413] mb-1.5">
                  {isEn ? 'Company / Organization' : 'اسم الشركة / الجهة'}
                </label>
                <input
                  id="rfq-company"
                  type="text"
                  value={customer.companyName}
                  onChange={(e) => updateField('companyName', e.target.value)}
                  placeholder={isEn ? 'e.g. Nile Industrial Co.' : 'مثال: شركة النيل للصناعات'}
                  className="w-full h-10 px-3 bg-white border border-[#E2E2DC] rounded-sm text-sm focus:border-[#2F4838]"
                />
              </div>

              <div>
                <label htmlFor="rfq-contact" className="block text-xs font-semibold text-[#141413] mb-1.5">
                  {isEn ? 'Contact Name *' : 'اسم المسؤول / العميل *'}
                </label>
                <input
                  id="rfq-contact"
                  type="text"
                  value={customer.contactName}
                  onChange={(e) => updateField('contactName', e.target.value)}
                  placeholder={isEn ? 'e.g. Eng. Ahmed Hassan' : 'مثال: م. أحمد حسن'}
                  className="w-full h-10 px-3 bg-white border border-[#E2E2DC] rounded-sm text-sm focus:border-[#2F4838]"
                />
                {errors.contactName && (
                  <p className="text-xs text-[#991B1B] mt-1">{errors.contactName}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rfq-phone" className="block text-xs font-semibold text-[#141413] mb-1.5">
                    {isEn ? 'Phone Number *' : 'رقم الهاتف *'}
                  </label>
                  <input
                    id="rfq-phone"
                    type="tel"
                    dir="ltr"
                    value={customer.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className={`w-full h-10 px-3 bg-white border border-[#E2E2DC] rounded-sm text-sm tabular-nums focus:border-[#2F4838] ${
                      isEn ? 'text-left' : 'text-right'
                    }`}
                  />
                  {errors.phone && <p className="text-xs text-[#991B1B] mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="rfq-email" className="block text-xs font-semibold text-[#141413] mb-1.5">
                    {isEn ? 'Email (Optional)' : 'البريد الإلكتروني (اختياري)'}
                  </label>
                  <input
                    id="rfq-email"
                    type="email"
                    dir="ltr"
                    value={customer.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="name@company.com"
                    className={`w-full h-10 px-3 bg-white border border-[#E2E2DC] rounded-sm text-sm focus:border-[#2F4838] ${
                      isEn ? 'text-left' : 'text-right'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rfq-address" className="block text-xs font-semibold text-[#141413] mb-1.5">
                  {isEn ? 'Site / Delivery Address (Optional)' : 'موقع العمل / عنوان التسليم (اختياري)'}
                </label>
                <input
                  id="rfq-address"
                  type="text"
                  value={customer.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder={isEn ? 'Industrial zone, city...' : 'المنطقة الصناعية / المحافظة...'}
                  className="w-full h-10 px-3 bg-white border border-[#E2E2DC] rounded-sm text-sm focus:border-[#2F4838]"
                />
              </div>

              <div>
                <label htmlFor="rfq-notes" className="block text-xs font-semibold text-[#141413] mb-1.5">
                  {isEn ? 'Additional Notes (Optional)' : 'ملاحظات عامة للطلب (اختياري)'}
                </label>
                <textarea
                  id="rfq-notes"
                  rows={3}
                  value={customer.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  placeholder={
                    isEn
                      ? 'Required deadline, site inspection timing...'
                      : 'الموعد المطلوب، مواعيد المعاينة، أو أي شروط خاصة...'
                  }
                  className="w-full p-3 bg-white border border-[#E2E2DC] rounded-sm text-sm focus:border-[#2F4838]"
                />
              </div>
            </form>
          )}

          {view === 'confirmation' && confirmedQuote && (
            <div className="py-4 space-y-5">
              <div className="bg-white border border-[#E2E2DC] rounded-sm p-6 text-center">
                <CheckCircle2 className="w-10 h-10 text-[#2F4838] mx-auto mb-3" strokeWidth={1.5} />
                <h3 className="font-display text-2xl font-bold text-[#141413] mb-1">
                  {isEn ? 'RFQ Created Successfully' : 'تم إنشاء طلب عرض السعر بنجاح'}
                </h3>
                <p className="text-sm text-[#5F5F59] tabular-nums">
                  {isEn
                    ? `Reference: ${confirmedQuote.refNumber}`
                    : `رقم المرجع: ${confirmedQuote.refNumber}`}
                </p>
                <p className="text-xs text-[#5F5F59] mt-2 leading-relaxed">
                  {lastSubmitSyncState === 'synced'
                    ? isEn
                      ? 'Your request has been delivered directly to Marasi management and is ready to export as an A4 PDF.'
                      : 'تم إرسال طلبك مباشرة إلى لوحة إدارة مراسي وهو جاهز للمعاينة أو التحميل بصيغة PDF بمقاس A4.'
                    : lastSubmitSyncState === 'offline'
                      ? isEn
                        ? 'Your request is saved on this device as an A4 PDF. Please also share it via WhatsApp if you are offline.'
                        : 'تم حفظ الطلب محلياً بصيغة A4. تعذر الإرسال السحابي حالياً، ويمكنك إرساله عبر واتساب أو المحاولة لاحقاً.'
                      : isEn
                        ? 'Sending your request to Marasi management and preparing your A4 PDF preview.'
                        : 'جارٍ إرسال الطلب إلى لوحة إدارة مراسي وتجهيز ملف PDF بمقاس A4.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenPdfPreview(confirmedQuote)}
                className="w-full h-12 bg-[#2F4838] text-white text-sm font-medium rounded-sm hover:bg-[#24382B] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileDown className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'Preview & Download PDF (A4)' : 'معاينة وتحميل PDF (A4)'}</span>
              </button>

              {confirmedWaUrl && (
                <a
                  href={confirmedWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-11 border border-[#2F4838] text-[#2F4838] bg-white hover:bg-[#2F4838] hover:text-white text-sm font-medium rounded-sm transition-colors inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'Share Summary on WhatsApp' : 'مشاركة ملخص الطلب عبر واتساب'}</span>
                </a>
              )}

              <div className="bg-white border border-[#E2E2DC] rounded-sm p-5 text-xs space-y-2">
                <h4 className="font-semibold text-[#141413] pb-2 border-b border-[#E2E2DC]">
                  {isEn ? 'Requested Items' : 'ملخص البنود'} ({confirmedQuote.items.length})
                </h4>
                {confirmedQuote.items.map((item, idx) => (
                  <div key={item.id} className="flex justify-between gap-3">
                    <span className="text-[#141413]">
                      {idx + 1}. {item.description}
                    </span>
                    <span className="text-[#5F5F59] shrink-0 tabular-nums">
                      {item.quantity} {item.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {view === 'history' && (
            <div className="space-y-4">
              {quotes.map((q) => (
                <div
                  key={q.id}
                  className="bg-white border border-[#E2E2DC] rounded-sm p-4 space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E2DC]">
                    <span className="font-semibold text-[#141413] tabular-nums">{q.refNumber}</span>
                    <span className="text-[#5F5F59]">{formatArabicDate(q.createdAt, lang)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#141413] font-medium truncate">
                      {q.customer.companyName || q.customer.contactName}
                    </span>
                    <span className="text-[#2F4838] font-medium shrink-0">
                      {q.status === 'priced'
                        ? isEn
                          ? 'Priced'
                          : 'تم التسعير'
                        : isEn
                          ? 'Pending Pricing'
                          : 'بانتظار التسعير'}
                    </span>
                  </div>
                  <div className="pt-2 flex items-center justify-between gap-2">
                    <span className="text-[#5F5F59] tabular-nums">
                      {isEn ? `${q.items.length} items` : `${q.items.length} بنود`}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenPdfPreview(q)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141413] hover:text-[#2F4838] cursor-pointer"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Open A4 PDF' : 'فتح PDF (A4)'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {view === 'list' && items.length > 0 && (
          <div className="px-6 py-5 bg-white border-t border-[#E2E2DC] space-y-2.5 shrink-0">
            <div className="flex justify-between text-xs text-[#5F5F59] mb-1">
              <span>{isEn ? 'Total requested items' : 'إجمالي عدد البنود'}</span>
              <span className="font-semibold text-[#141413] tabular-nums">{items.length}</span>
            </div>
            <button
              type="button"
              onClick={() => setView('form')}
              className="w-full h-11 bg-[#141413] text-white text-sm font-medium rounded-sm hover:bg-[#2F4838] transition-colors cursor-pointer"
            >
              {isEn ? 'Continue to Generate A4 RFQ' : 'متابعة وإصدار طلب عرض السعر (A4)'}
            </button>
          </div>
        )}

        {view === 'form' && (
          <div className="px-6 py-5 bg-white border-t border-[#E2E2DC] shrink-0">
            <button
              type="submit"
              form="rfq-submit-form"
              className="w-full h-12 bg-[#2F4838] text-white text-sm font-medium rounded-sm hover:bg-[#24382B] transition-colors cursor-pointer"
            >
              {isEn ? 'Submit RFQ & Open A4 Preview' : 'إرسال الطلب وعرض ملف A4'}
            </button>
          </div>
        )}

        {view === 'confirmation' && (
          <div className="px-6 py-4 bg-white border-t border-[#E2E2DC] shrink-0">
            <button
              type="button"
              onClick={handleClose}
              className="w-full h-11 bg-[#141413] text-white text-sm font-medium rounded-sm hover:bg-[#2F4838] transition-colors cursor-pointer"
            >
              {isEn ? 'Back to Storefront' : 'العودة للرئيسية'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

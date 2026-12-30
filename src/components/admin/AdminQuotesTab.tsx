import { useState } from 'react';
import { ArrowLeft, ArrowRight, FileDown, Plus, Trash2 } from 'lucide-react';
import {
  calculateLineTotal,
  calculateQuoteTotals,
  formatArabicDate,
  formatMoneyAmount,
} from '../../utils/rfqLogic';
import { CompanySettings, Language, QuoteStatus, RfqLineItem, RfqQuoteRecord } from '../../types/store';

interface AdminQuotesTabProps {
  lang: Language;
  quotes: RfqQuoteRecord[];
  settings: CompanySettings;
  onUpdateQuote: (quote: RfqQuoteRecord) => void;
  onCreateNewQuote: () => RfqQuoteRecord;
  onDeleteQuote: (id: string) => void;
  onOpenPdfPreview: (quote: RfqQuoteRecord) => void;
}

export function AdminQuotesTab({
  lang,
  quotes,
  settings,
  onUpdateQuote,
  onCreateNewQuote,
  onDeleteQuote,
  onOpenPdfPreview,
}: AdminQuotesTabProps) {
  const isEn = lang === 'en';
  const BackArrow = isEn ? ArrowLeft : ArrowRight;
  const [selectedId, setSelectedId] = useState<string | null>(quotes[0]?.id ?? null);

  const selected = quotes.find((q) => q.id === selectedId) ?? null;

  const handleCreate = () => {
    const created = onCreateNewQuote();
    setSelectedId(created.id);
  };

  const updateItemField = <K extends keyof RfqLineItem>(
    quote: RfqQuoteRecord,
    itemId: string,
    key: K,
    value: RfqLineItem[K]
  ) => {
    const nextItems = quote.items.map((it) => (it.id === itemId ? { ...it, [key]: value } : it));
    const totals = calculateQuoteTotals(nextItems);
    const nextStatus: QuoteStatus = totals.hasAnyPrice ? 'priced' : 'pending';
    onUpdateQuote({
      ...quote,
      items: nextItems,
      subtotal: totals.subtotal,
      status: quote.status === 'sent' ? 'sent' : nextStatus,
    });
  };

  const handleAddRow = (quote: RfqQuoteRecord) => {
    const nextItems: RfqLineItem[] = [
      ...quote.items,
      {
        id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        isCustom: true,
        description: '',
        unit: isEn ? 'Unit' : 'عدد',
        quantity: 1,
        unitPrice: null,
      },
    ];
    onUpdateQuote({ ...quote, items: nextItems });
  };

  const handleRemoveRow = (quote: RfqQuoteRecord, itemId: string) => {
    const nextItems = quote.items.filter((it) => it.id !== itemId);
    const totals = calculateQuoteTotals(nextItems);
    onUpdateQuote({
      ...quote,
      items: nextItems,
      subtotal: totals.subtotal,
    });
  };

  if (selected) {
    const { subtotal, hasAnyPrice } = calculateQuoteTotals(selected.items);
    const currency = selected.currency || (isEn ? settings.currencyEn : settings.currencyAr);

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E2DC]">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F5F59] hover:text-[#141413] cursor-pointer"
          >
            <BackArrow className="w-3.5 h-3.5" />
            <span>{isEn ? 'All Requests & Quotes' : 'العودة لجميع الطلبات والعروض'}</span>
          </button>

          <div className="flex items-center gap-2">
            <select
              value={selected.status}
              onChange={(e) =>
                onUpdateQuote({ ...selected, status: e.target.value as QuoteStatus })
              }
              aria-label={isEn ? 'Quote status' : 'حالة الطلب'}
              className="h-9 px-2.5 bg-white border border-[#E2E2DC] rounded-sm text-xs font-medium cursor-pointer"
            >
              <option value="pending">{isEn ? 'Pending Pricing' : 'بانتظار التسعير'}</option>
              <option value="priced">{isEn ? 'Priced' : 'تم التسعير'}</option>
              <option value="sent">{isEn ? 'Sent to Client' : 'تم الإرسال للعميل'}</option>
            </select>

            <button
              type="button"
              onClick={() => onOpenPdfPreview(selected)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#2F4838] text-white text-xs font-medium rounded-sm hover:bg-[#24382B] transition-colors cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>{isEn ? 'Preview PDF (A4)' : 'معاينة وتحميل A4'}</span>
            </button>
          </div>
        </div>

        {/* Client Info Editing */}
        <div className="bg-white border border-[#E2E2DC] rounded-sm p-4 space-y-3">
          <div className="flex items-center justify-between text-xs pb-2 border-b border-[#E2E2DC]">
            <span className="font-bold text-[#141413] tabular-nums">{selected.refNumber}</span>
            <span className="text-[#5F5F59]">{formatArabicDate(selected.createdAt, lang)}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[#5F5F59] mb-1">
                {isEn ? 'Company / Organization' : 'الشركة / الجهة'}
              </label>
              <input
                type="text"
                value={selected.customer.companyName}
                onChange={(e) =>
                  onUpdateQuote({
                    ...selected,
                    customer: { ...selected.customer, companyName: e.target.value },
                  })
                }
                className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
              />
            </div>
            <div>
              <label className="block text-[#5F5F59] mb-1">
                {isEn ? 'Contact Name' : 'اسم المسؤول / العميل'}
              </label>
              <input
                type="text"
                value={selected.customer.contactName}
                onChange={(e) =>
                  onUpdateQuote({
                    ...selected,
                    customer: { ...selected.customer, contactName: e.target.value },
                  })
                }
                className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
              />
            </div>
            <div>
              <label className="block text-[#5F5F59] mb-1">{isEn ? 'Phone' : 'الهاتف'}</label>
              <input
                type="text"
                dir="ltr"
                value={selected.customer.phone}
                onChange={(e) =>
                  onUpdateQuote({
                    ...selected,
                    customer: { ...selected.customer, phone: e.target.value },
                  })
                }
                className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[#5F5F59] mb-1">{isEn ? 'Address' : 'العنوان'}</label>
              <input
                type="text"
                value={selected.customer.address}
                onChange={(e) =>
                  onUpdateQuote({
                    ...selected,
                    customer: { ...selected.customer, address: e.target.value },
                  })
                }
                className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
              />
            </div>
          </div>
        </div>

        {/* 5-Column Pricing Table Editor */}
        <div className="bg-white border border-[#E2E2DC] rounded-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E2DC] flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-[#141413]">
              {isEn ? 'Line Items & Unit Pricing' : 'بنود عرض السعر وتحديد السعر للوحدة'}
            </h3>
            <button
              type="button"
              onClick={() => handleAddRow(selected)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2F4838] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isEn ? 'Add row' : 'إضافة بند'}</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead className="bg-[#F8F8F6] text-[#5F5F59] border-b border-[#E2E2DC]">
                <tr>
                  <th className="py-2.5 px-2 text-center w-10">{isEn ? '#' : 'م'}</th>
                  <th className="py-2.5 px-2 text-start min-w-[200px]">{isEn ? 'Description' : 'توصيف'}</th>
                  <th className="py-2.5 px-2 text-center w-24">{isEn ? 'Unit' : 'الوحدة'}</th>
                  <th className="py-2.5 px-2 text-center w-20">{isEn ? 'Qty' : 'الكمية'}</th>
                  <th className="py-2.5 px-2 text-center w-28">
                    {isEn ? `Unit Price (${currency})` : `سعر الوحدة (${currency})`}
                  </th>
                  <th className="py-2.5 px-2 text-center w-10" aria-label={isEn ? 'Delete' : 'حذف'} />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E2DC]">
                {selected.items.map((item, idx) => {
                  const lineTotal = calculateLineTotal(item.unitPrice, item.quantity);
                  return (
                    <tr key={item.id}>
                      <td className="p-2 text-center text-[#5F5F59] tabular-nums align-top pt-3">
                        {idx + 1}
                      </td>
                      <td className="p-2 align-top space-y-1">
                        <input
                          type="text"
                          value={item.description}
                          placeholder={isEn ? 'Item description...' : 'توصيف البند...'}
                          onChange={(e) =>
                            updateItemField(selected, item.id, 'description', e.target.value)
                          }
                          className="w-full h-9 px-2 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm text-xs"
                        />
                        {item.unitPrice !== null && (
                          <div className="text-[10.5px] text-[#2F4838] tabular-nums">
                            {isEn ? 'Line total: ' : 'إجمالي البند: '}
                            {formatMoneyAmount(lineTotal, currency, lang)}
                          </div>
                        )}
                      </td>
                      <td className="p-2 align-top">
                        <input
                          type="text"
                          value={item.unit}
                          onChange={(e) => updateItemField(selected, item.id, 'unit', e.target.value)}
                          className="w-full h-9 px-2 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm text-xs text-center"
                        />
                      </td>
                      <td className="p-2 align-top">
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            updateItemField(
                              selected,
                              item.id,
                              'quantity',
                              Number.isFinite(val) && val > 0 ? val : 1
                            );
                          }}
                          className="w-full h-9 px-2 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm text-xs text-center tabular-nums"
                        />
                      </td>
                      <td className="p-2 align-top">
                        <input
                          type="number"
                          min={0}
                          step="any"
                          placeholder="—"
                          value={item.unitPrice === null ? '' : item.unitPrice}
                          onChange={(e) => {
                            const raw = e.target.value.trim();
                            if (raw === '') {
                              updateItemField(selected, item.id, 'unitPrice', null);
                            } else {
                              const num = parseFloat(raw);
                              updateItemField(
                                selected,
                                item.id,
                                'unitPrice',
                                Number.isFinite(num) && num >= 0 ? num : null
                              );
                            }
                          }}
                          className="w-full h-9 px-2 bg-white border border-[#2F4838]/40 rounded-sm text-xs text-center font-semibold tabular-nums focus:border-[#2F4838]"
                        />
                      </td>
                      <td className="p-2 text-center align-top pt-3">
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(selected, item.id)}
                          aria-label={isEn ? 'Remove row' : 'حذف البند'}
                          className="text-[#8E8D87] hover:text-[#991B1B] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3.5 bg-[#F8F8F6] border-t border-[#E2E2DC] flex items-center justify-between gap-4">
            <span className="text-xs font-semibold text-[#5F5F59]">
              {isEn ? 'Auto-Calculated Total' : 'الإجمالي التلقائي لعرض السعر'}
            </span>
            <span className="text-base font-bold text-[#2F4838] tabular-nums">
              {hasAnyPrice ? formatMoneyAmount(subtotal, currency, lang) : '—'}
            </span>
          </div>
        </div>

        {/* Delete Record */}
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => {
              onDeleteQuote(selected.id);
              setSelectedId(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs text-[#991B1B] hover:underline cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isEn ? 'Delete this quotation' : 'حذف هذا الطلب نهائياً'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#5F5F59]">
          {isEn
            ? 'Review client RFQs, enter unit prices, or issue a new official A4 quotation.'
            : 'استقبل طلبات عروض الأسعار من العملاء وحدد السعر لكل بند، أو أنشئ عرض سعر جديداً.'}
        </p>
        <button
          type="button"
          onClick={handleCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#141413] text-white text-xs font-medium rounded-sm hover:bg-[#2F4838] transition-colors whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{isEn ? 'New Quotation' : 'إنشاء عرض سعر جديد'}</span>
        </button>
      </div>

      {quotes.length === 0 ? (
        <div className="py-14 px-6 text-center bg-white border border-[#E2E2DC] rounded-sm">
          <p className="font-display text-xl font-bold text-[#141413] mb-1.5">
            {isEn ? 'No quotation requests yet' : 'لا توجد طلبات عروض أسعار بعد'}
          </p>
          <p className="text-xs text-[#5F5F59] mb-5">
            {isEn
              ? 'Client RFQs submitted on the storefront will appear here automatically.'
              : 'أي طلب يرسله العميل من الواجهة الرئيسية سيظهر هنا مباشرة للتسعير.'}
          </p>
          <button
            type="button"
            onClick={handleCreate}
            className="px-4 py-2 bg-[#2F4838] text-white text-xs font-medium rounded-sm hover:bg-[#24382B] cursor-pointer"
          >
            {isEn ? 'Create First Quotation' : 'إنشاء أول عرض سعر'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {quotes.map((q) => {
            const { subtotal, hasAnyPrice } = calculateQuoteTotals(q.items);
            const currency = q.currency || (isEn ? settings.currencyEn : settings.currencyAr);
            return (
              <div
                key={q.id}
                className="bg-white border border-[#E2E2DC] rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-[#5F5F59] mb-1">
                    <span className="font-bold text-[#141413] tabular-nums">{q.refNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatArabicDate(q.createdAt, lang)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#2F4838]">
                      {q.status === 'sent'
                        ? isEn
                          ? 'Sent'
                          : 'مُرسل'
                        : q.status === 'priced' || hasAnyPrice
                          ? isEn
                            ? 'Priced'
                            : 'مسعّر'
                          : isEn
                            ? 'Pending'
                            : 'بانتظار التسعير'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#141413] truncate">
                    {q.customer.companyName || q.customer.contactName || (isEn ? 'Unnamed Client' : 'عميل جديد')}
                  </p>
                  <p className="text-xs text-[#5F5F59] tabular-nums mt-0.5">
                    {isEn ? `${q.items.length} items` : `${q.items.length} بنود`}
                    {' · '}
                    {hasAnyPrice
                      ? formatMoneyAmount(subtotal, currency, lang)
                      : isEn
                        ? 'Unpriced'
                        : 'لم يُسعَّر بعد'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedId(q.id)}
                    className="px-3.5 py-2 bg-[#141413] text-white text-xs font-medium rounded-sm hover:bg-[#2F4838] transition-colors cursor-pointer"
                  >
                    {isEn ? 'Price / Edit' : 'تسعير وتعديل'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPdfPreview(q)}
                    aria-label={isEn ? `Preview PDF ${q.refNumber}` : `معاينة PDF ${q.refNumber}`}
                    className="px-3 py-2 bg-white border border-[#E2E2DC] text-[#141413] text-xs font-medium rounded-sm hover:border-[#141413] transition-colors inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

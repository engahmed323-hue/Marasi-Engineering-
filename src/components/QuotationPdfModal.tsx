import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { FileDown, Loader2, Printer, X } from 'lucide-react';
import {
  calculateLineTotal,
  calculateQuoteTotals,
  formatArabicDate,
  formatMoneyAmount,
} from '../utils/rfqLogic';
import { CompanySettings, Language, RfqQuoteRecord } from '../types/store';

interface QuotationPdfModalProps {
  lang: Language;
  quote: RfqQuoteRecord | null;
  settings: CompanySettings;
  onClose: () => void;
}

export function QuotationPdfModal({
  lang,
  quote,
  settings,
  onClose,
}: QuotationPdfModalProps) {
  const isEn = lang === 'en';
  const sheetRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  if (!quote) return null;

  const isDocEn = quote.lang === 'en';
  const docDir = isDocEn ? 'ltr' : 'rtl';
  const companyName = isDocEn ? settings.companyNameEn : settings.companyNameAr;
  const companyAddress = isDocEn ? settings.addressEn : settings.addressAr;
  const { subtotal, hasAnyPrice } = calculateQuoteTotals(quote.items);
  const effectiveCurrency = quote.currency || (isDocEn ? settings.currencyEn : settings.currencyAr);

  const handleDownloadPdf = async () => {
    const node = sheetRef.current;
    if (!node) return;
    setDownloading(true);
    setDownloadError('');
    try {
      // Ensure fonts are loaded before snapshot so Arabic shaping matches perfectly
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#FFFFFF',
      });

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
      const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm

      const img = new Image();
      img.src = dataUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image load failed'));
      });

      const imgHeight = (img.height * pageWidth) / img.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(dataUrl, 'PNG', 0, position, pageWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;

      while (heightLeft > 2) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(dataUrl, 'PNG', 0, position, pageWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;
      }

      pdf.save(`${quote.refNumber}.pdf`);
    } catch {
      setDownloadError(
        isEn
          ? 'Could not generate PDF automatically. Please use the Print A4 button and choose "Save as PDF".'
          : 'تعذر إنشاء ملف PDF تلقائياً في هذا المتصفح. يمكنك استخدام زر "طباعة A4" واختيار "حفظ كـ PDF".'
      );
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#141413]/65 backdrop-blur-[2px] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Official A4 Quotation Preview' : 'معاينة عرض السعر الرسمي A4'}
    >
      {/* Top Action Bar */}
      <div className="no-print bg-[#141413] text-white px-4 sm:px-6 h-16 flex items-center justify-between gap-4 shrink-0">
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-semibold truncate tabular-nums">
            {isEn ? `A4 Document · ${quote.refNumber}` : `مستند A4 الرسمي · ${quote.refNumber}`}
          </h2>
          <p className="text-[11px] text-white/65 truncate">
            {hasAnyPrice
              ? isEn
                ? 'Priced Quotation'
                : 'عرض سعر مسعّر'
              : isEn
                ? 'Client RFQ (Price blank for management)'
                : 'طلب عرض سعر (خانة السعر فارغة للتسعير من الإدارة)'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{isEn ? 'Print A4' : 'طباعة A4'}</span>
          </button>

          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-[#2F4838] hover:bg-[#3A5945] text-white text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            {downloading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileDown className="w-3.5 h-3.5" />
            )}
            <span>{isEn ? 'Download PDF (A4)' : 'تحميل PDF (A4)'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close PDF preview' : 'إغلاق المعاينة'}
            className="w-9 h-9 flex items-center justify-center text-white/75 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {downloadError && (
        <div className="no-print bg-[#FEF2F2] border-b border-[#FECACA] text-[#991B1B] px-6 py-2.5 text-xs text-center">
          {downloadError}
        </div>
      )}

      {/* Scrollable A4 Paper Viewport */}
      <div className="flex-1 overflow-auto p-4 sm:p-8 flex justify-center items-start bg-[#2A2A27]">
        <div
          id="marasi-a4-print-root"
          ref={sheetRef}
          dir={docDir}
          style={{
            width: '794px',
            minHeight: '1123px',
            backgroundColor: '#FFFFFF',
            color: '#141413',
            fontFamily: isDocEn
              ? '"Plus Jakarta Sans", system-ui, sans-serif'
              : '"Tajawal", "El Messiri", system-ui, sans-serif',
            padding: '44px 42px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
          }}
          className="shadow-2xl shrink-0"
        >
          {/* 1. Official Letterhead Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '24px',
              paddingBottom: '20px',
              borderBottom: '2px solid #141413',
              marginBottom: '22px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {settings.logoImage && (
                <img
                  src={settings.logoImage}
                  alt={companyName}
                  style={{
                    width: '68px',
                    height: '68px',
                    objectFit: 'contain',
                    border: '1px solid #E2E2DC',
                    padding: '3px',
                    backgroundColor: '#F8F8F6',
                    borderRadius: '3px',
                  }}
                />
              )}
              <div>
                <h1
                  style={{
                    fontFamily: isDocEn
                      ? '"Plus Jakarta Sans", sans-serif'
                      : '"El Messiri", "Tajawal", sans-serif',
                    fontSize: '21px',
                    fontWeight: 700,
                    color: '#141413',
                    margin: '0 0 4px 0',
                    lineHeight: 1.3,
                  }}
                >
                  {companyName}
                </h1>
                <p style={{ fontSize: '12px', color: '#5F5F59', margin: '0 0 2px 0' }}>
                  {companyAddress}
                </p>
                <p style={{ fontSize: '12px', color: '#141413', margin: '0', fontWeight: 500 }}>
                  {isDocEn ? 'Tax Reg. No.: ' : 'رقم السجل الضريبي: '}
                  <span>{settings.taxRegNumber || 'قيد التحديث'}</span>
                </p>
                {(settings.phone || settings.email) && (
                  <p style={{ fontSize: '11px', color: '#5F5F59', margin: '2px 0 0 0' }} dir="ltr">
                    {[settings.phone, settings.email].filter(Boolean).join('  ·  ')}
                  </p>
                )}
              </div>
            </div>

            <div
              style={{
                textAlign: isDocEn ? 'right' : 'left',
                fontSize: '12px',
                minWidth: '185px',
              }}
            >
              <div
                style={{
                  fontSize: '14px',
                  fontWeight: 700,
                  color: '#2F4838',
                  marginBottom: '6px',
                }}
              >
                {hasAnyPrice
                  ? isDocEn
                    ? 'OFFICIAL QUOTATION'
                    : 'عرض سعر رسمي'
                  : isDocEn
                    ? 'REQUEST FOR QUOTATION'
                    : 'طلب عرض سعر'}
              </div>
              <div style={{ color: '#5F5F59', marginBottom: '3px' }}>
                {isDocEn ? 'Ref: ' : 'المرجع: '}
                <strong style={{ color: '#141413' }}>{quote.refNumber}</strong>
              </div>
              <div style={{ color: '#5F5F59' }}>
                {isDocEn ? 'Date: ' : 'التاريخ: '}
                <strong style={{ color: '#141413' }}>
                  {formatArabicDate(quote.createdAt, quote.lang)}
                </strong>
              </div>
            </div>
          </div>

          {/* Client Info Strip */}
          <div
            style={{
              backgroundColor: '#F8F8F6',
              border: '1px solid #E2E2DC',
              padding: '14px 16px',
              marginBottom: '20px',
              borderRadius: '2px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '8px 24px',
              fontSize: '12px',
            }}
          >
            <div>
              <span style={{ color: '#5F5F59' }}>
                {isDocEn ? 'Client / Company: ' : 'السادة / الجهة: '}
              </span>
              <strong style={{ color: '#141413' }}>
                {quote.customer.companyName || quote.customer.contactName || '—'}
              </strong>
            </div>
            <div>
              <span style={{ color: '#5F5F59' }}>
                {isDocEn ? 'Attention: ' : 'عناية: '}
              </span>
              <strong style={{ color: '#141413' }}>
                {quote.customer.contactName || '—'}
              </strong>
            </div>
            <div>
              <span style={{ color: '#5F5F59' }}>
                {isDocEn ? 'Phone: ' : 'الهاتف: '}
              </span>
              <span style={{ color: '#141413' }} dir="ltr">
                {quote.customer.phone || '—'}
              </span>
            </div>
            <div>
              <span style={{ color: '#5F5F59' }}>
                {isDocEn ? 'Address / Site: ' : 'العنوان / الموقع: '}
              </span>
              <span style={{ color: '#141413' }}>
                {quote.customer.address || '—'}
              </span>
            </div>
            {quote.customer.email && (
              <div>
                <span style={{ color: '#5F5F59' }}>
                  {isDocEn ? 'Email: ' : 'البريد الإلكتروني: '}
                </span>
                <span style={{ color: '#141413' }} dir="ltr">
                  {quote.customer.email}
                </span>
              </div>
            )}
            {quote.customer.notes && (
              <div style={{ gridColumn: '1 / -1', marginTop: '4px', paddingTop: '6px', borderTop: '1px solid #E2E2DC' }}>
                <span style={{ color: '#5F5F59' }}>
                  {isDocEn ? 'Client Notes: ' : 'ملاحظات العميل: '}
                </span>
                <span style={{ color: '#141413' }}>{quote.customer.notes}</span>
              </div>
            )}
          </div>

          {/* 2. Editable Preamble */}
          <p
            style={{
              fontSize: '13px',
              lineHeight: 1.85,
              color: '#141413',
              margin: '0 0 18px 0',
              whiteSpace: 'pre-line',
            }}
          >
            {quote.preamble || (isDocEn ? settings.preambleEn : settings.preambleAr)}
          </p>

          {/* 3. STRICT 5-COLUMN TABLE: مسلسل | توصيف | الوحدة | الكمية | السعر */}
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              marginBottom: '16px',
              fontSize: '12.5px',
              border: '1px solid #141413',
            }}
          >
            <thead>
              <tr style={{ backgroundColor: '#141413', color: '#FFFFFF' }}>
                <th
                  style={{
                    width: '8%',
                    padding: '11px 8px',
                    border: '1px solid #141413',
                    textAlign: 'center',
                    fontWeight: 700,
                  }}
                >
                  {isDocEn ? 'No.' : 'مسلسل'}
                </th>
                <th
                  style={{
                    width: '48%',
                    padding: '11px 12px',
                    border: '1px solid #141413',
                    textAlign: isDocEn ? 'left' : 'right',
                    fontWeight: 700,
                  }}
                >
                  {isDocEn ? 'Description' : 'توصيف'}
                </th>
                <th
                  style={{
                    width: '13%',
                    padding: '11px 8px',
                    border: '1px solid #141413',
                    textAlign: 'center',
                    fontWeight: 700,
                  }}
                >
                  {isDocEn ? 'Unit' : 'الوحدة'}
                </th>
                <th
                  style={{
                    width: '11%',
                    padding: '11px 8px',
                    border: '1px solid #141413',
                    textAlign: 'center',
                    fontWeight: 700,
                  }}
                >
                  {isDocEn ? 'Qty' : 'الكمية'}
                </th>
                <th
                  style={{
                    width: '20%',
                    padding: '11px 10px',
                    border: '1px solid #141413',
                    textAlign: 'center',
                    fontWeight: 700,
                  }}
                >
                  {isDocEn ? 'Price' : 'السعر'}
                </th>
              </tr>
            </thead>
            <tbody>
              {quote.items.map((item, idx) => {
                const priced =
                  item.unitPrice !== null &&
                  item.unitPrice !== undefined &&
                  Number.isFinite(item.unitPrice);
                const lineTotal = priced ? calculateLineTotal(item.unitPrice, item.quantity) : null;

                return (
                  <tr
                    key={item.id}
                    style={{
                      backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8F8F6',
                    }}
                  >
                    <td
                      style={{
                        padding: '11px 8px',
                        border: '1px solid #D4D4CC',
                        textAlign: 'center',
                        verticalAlign: 'top',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {idx + 1}
                    </td>
                    <td
                      style={{
                        padding: '11px 12px',
                        border: '1px solid #D4D4CC',
                        textAlign: isDocEn ? 'left' : 'right',
                        verticalAlign: 'top',
                        lineHeight: 1.6,
                      }}
                    >
                      <div style={{ fontWeight: 600, color: '#141413' }}>{item.description}</div>
                      {item.techTermEn && (
                        <div style={{ fontSize: '11px', color: '#5F5F59', marginTop: '2px' }} dir="ltr">
                          {item.techTermEn}
                        </div>
                      )}
                      {item.notes && (
                        <div style={{ fontSize: '11px', color: '#5F5F59', marginTop: '3px' }}>
                          {item.notes}
                        </div>
                      )}
                    </td>
                    <td
                      style={{
                        padding: '11px 8px',
                        border: '1px solid #D4D4CC',
                        textAlign: 'center',
                        verticalAlign: 'top',
                      }}
                    >
                      {item.unit}
                    </td>
                    <td
                      style={{
                        padding: '11px 8px',
                        border: '1px solid #D4D4CC',
                        textAlign: 'center',
                        verticalAlign: 'top',
                        fontWeight: 600,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {item.quantity}
                    </td>
                    <td
                      style={{
                        padding: '11px 10px',
                        border: '1px solid #D4D4CC',
                        textAlign: 'center',
                        verticalAlign: 'top',
                        fontWeight: priced ? 700 : 400,
                        color: priced ? '#141413' : '#8E8D87',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {priced ? (
                        <div>
                          <div>{formatMoneyAmount(lineTotal, effectiveCurrency, quote.lang)}</div>
                          {item.quantity > 1 && (
                            <div
                              style={{ fontSize: '10.5px', fontWeight: 400, color: '#5F5F59', marginTop: '2px' }}
                              dir={docDir}
                            >
                              {item.quantity} × {formatMoneyAmount(item.unitPrice, effectiveCurrency, quote.lang)}
                            </div>
                          )}
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                );
              })}

              {/* Auto-Calculated Total Row */}
              {hasAnyPrice && (
                <tr style={{ backgroundColor: '#EFEFEC' }}>
                  <td
                    colSpan={4}
                    style={{
                      padding: '12px 14px',
                      border: '1px solid #141413',
                      textAlign: isDocEn ? 'right' : 'left',
                      fontWeight: 700,
                      fontSize: '13.5px',
                      color: '#141413',
                    }}
                  >
                    {isDocEn ? 'Total Amount' : 'الإجمالي'}
                  </td>
                  <td
                    style={{
                      padding: '12px 10px',
                      border: '1px solid #141413',
                      textAlign: 'center',
                      fontWeight: 700,
                      fontSize: '14px',
                      color: '#2F4838',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {formatMoneyAmount(subtotal, effectiveCurrency, quote.lang)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {!hasAnyPrice && (
            <p
              style={{
                fontSize: '11.5px',
                color: '#5F5F59',
                margin: '0 0 22px 0',
              }}
            >
              {isDocEn
                ? 'Note: Unit prices are left blank (—) and will be finalized by management.'
                : 'ملاحظة: عمود السعر يُترك فارغاً (—) لحين مراجعته واعتماده من الإدارة.'}
            </p>
          )}

          {/* 4. Editable Terms & Conditions */}
          <div
            style={{
              marginTop: '18px',
              paddingTop: '16px',
              borderTop: '1px solid #E2E2DC',
            }}
          >
            <h3
              style={{
                fontSize: '13px',
                fontWeight: 700,
                color: '#141413',
                margin: '0 0 8px 0',
              }}
            >
              {isDocEn ? 'Terms & Notes' : 'الشروط والملاحظات'}
            </h3>
            <p
              style={{
                fontSize: '12px',
                lineHeight: 1.9,
                color: '#5F5F59',
                margin: 0,
                whiteSpace: 'pre-line',
              }}
            >
              {quote.terms || (isDocEn ? settings.termsEn : settings.termsAr)}
            </p>
          </div>

          {/* 5. Signature & Official Stamp Area */}
          <div
            style={{
              marginTop: 'auto',
              paddingTop: '48px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '40px',
            }}
          >
            <div style={{ width: '44%', textAlign: 'center' }}>
              <p style={{ fontSize: '12px', fontWeight: 700, color: '#141413', margin: '0 0 42px 0' }}>
                {isDocEn ? 'Client Acceptance' : 'توقيع العميل / الاستلام'}
              </p>
              <div style={{ borderTop: '1px solid #141413', paddingTop: '6px', fontSize: '11px', color: '#5F5F59' }}>
                {isDocEn ? 'Name & Signature' : 'الاسم والتوقيع'}
              </div>
            </div>

            <div style={{ width: '44%', textAlign: 'center' }}>
              <p style={{ fontSize: '12px', fontWeight: 700, color: '#141413', margin: '0 0 42px 0' }}>
                {isDocEn ? 'Signature & Company Stamp' : 'توقيع وختم الشركة'}
              </p>
              <div style={{ borderTop: '1px solid #141413', paddingTop: '6px', fontSize: '11px', color: '#5F5F59' }}>
                {companyName}
              </div>
            </div>
          </div>

          {/* Footer line on A4 paper */}
          <div
            style={{
              marginTop: '24px',
              paddingTop: '10px',
              borderTop: '1px solid #E2E2DC',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '10.5px',
              color: '#8E8D87',
            }}
          >
            <span>{companyName}</span>
            <span>{companyAddress}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

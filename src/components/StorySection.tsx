import { ArrowLeft, ArrowRight, Building2, Mail, MapPin, MessageCircle, Phone, Smartphone } from 'lucide-react';
import { METHOD_PILLARS_AR, METHOD_PILLARS_EN } from '../data/marasiData';
import { CompanySettings, Language } from '../types/store';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  getEffectiveMobileNumbers,
  getEffectiveWhatsAppNumbers,
} from '../utils/rfqLogic';

interface StorySectionProps {
  lang: Language;
  settings: CompanySettings;
  onOpenRfq: () => void;
  onOpenCustomItem: () => void;
}

export function StorySection({
  lang,
  settings,
  onOpenRfq,
  onOpenCustomItem,
}: StorySectionProps) {
  const isEn = lang === 'en';
  const pillars = isEn ? METHOD_PILLARS_EN : METHOD_PILLARS_AR;
  const ForwardArrow = isEn ? ArrowRight : ArrowLeft;
  const landline = (settings.landline ?? '').trim();
  const mobileNumbers = getEffectiveMobileNumbers(settings);
  const whatsappNumbers = getEffectiveWhatsAppNumbers(settings);

  return (
    <section id="about" className="bg-white py-12 lg:py-16 min-h-[75vh]">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Methodology Column */}
          <div className="lg:col-span-6">
            <p className="text-xs font-medium text-[#5F5F59] mb-2">
              {isEn ? 'About Us & Execution Methodology' : 'من نحن · منهجية العمل والتنفيذ'}
            </p>
            <h1
              className="font-display text-2xl sm:text-3xl font-bold text-[#141413] leading-tight mb-5"
              style={{ textWrap: 'balance' }}
            >
              {isEn
                ? 'Precision in every maintenance scope and supply line'
                : 'دقة التنفيذ هي أساس الاعتمادية الصناعية'}
            </h1>
            <p className="text-[15px] text-[#5F5F59] leading-[1.85] max-w-[54ch] mb-8">
              {isEn
                ? 'From mechanical overhauls for critical rotating equipment to reliable spare parts delivery, every quotation is documented clearly in an official A4 format.'
                : 'في مراسي للخدمات الهندسية والتوريدات، نعتمد الوضوح الفني والمالي في كل طلب—بدءاً من توصيف البند وحتى إصدار عرض السعر الرسمي المعتمد بمقاس A4.'}
            </p>

            <div className="divide-y divide-[#E2E2DC] border-t border-b border-[#E2E2DC]">
              {pillars.map((pillar) => (
                <div key={pillar.index} className="py-5 flex gap-5">
                  <span className="text-sm font-semibold text-[#2F4838] tabular-nums shrink-0 pt-0.5">
                    {pillar.index}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#141413] mb-1">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#5F5F59] leading-[1.7]">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Company Profile & Direct RFQ Summary */}
          <div className="lg:col-span-6 lg:pt-2">
            <p className="text-xs font-medium text-[#5F5F59] mb-2">
              {isEn ? 'Company Identity & Contact' : 'البيانات الرسمية والتواصل'}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#141413] leading-tight mb-6">
              {isEn ? settings.companyNameEn : settings.companyNameAr}
            </h3>

            <div className="bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm p-6 sm:p-7 space-y-5">
              <div className="space-y-4 text-sm text-[#141413]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#2F4838] mt-1 shrink-0" strokeWidth={1.75} />
                  <div>
                    <p className="text-xs text-[#5F5F59] mb-0.5">{isEn ? 'Headquarters' : 'العنوان'}</p>
                    <p className="font-medium">{isEn ? settings.addressEn : settings.addressAr}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Building2 className="w-4 h-4 text-[#2F4838] mt-1 shrink-0" strokeWidth={1.75} />
                  <div>
                    <p className="text-xs text-[#5F5F59] mb-0.5">
                      {isEn ? 'Tax Registration Number' : 'رقم السجل الضريبي'}
                    </p>
                    <p className="font-medium tabular-nums">{settings.taxRegNumber || 'قيد التحديث'}</p>
                  </div>
                </div>

                {landline && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#2F4838] mt-1 shrink-0" strokeWidth={1.75} />
                    <div>
                      <p className="text-xs text-[#5F5F59] mb-0.5">
                        {isEn ? 'Landline' : 'التليفون الأرضي'}
                      </p>
                      <a
                        href={buildTelUrl(landline) || undefined}
                        className="font-medium tabular-nums hover:text-[#2F4838]"
                        dir="ltr"
                      >
                        {landline}
                      </a>
                    </div>
                  </div>
                )}

                {mobileNumbers.length > 0 && (
                  <div className="flex items-start gap-3">
                    <Smartphone className="w-4 h-4 text-[#2F4838] mt-1 shrink-0" strokeWidth={1.75} />
                    <div>
                      <p className="text-xs text-[#5F5F59] mb-0.5">
                        {isEn ? 'Mobile Numbers' : 'أرقام المحمول'}
                      </p>
                      <div className="flex flex-col items-start gap-0.5">
                        {mobileNumbers.map((num, idx) => (
                          <a
                            key={`smob-${idx}`}
                            href={buildTelUrl(num) || undefined}
                            className="font-medium tabular-nums hover:text-[#2F4838]"
                            dir="ltr"
                          >
                            {num}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {whatsappNumbers.length > 0 && (
                  <div className="flex items-start gap-3">
                    <MessageCircle
                      className="w-4 h-4 text-[#2F4838] mt-1 shrink-0"
                      strokeWidth={1.75}
                    />
                    <div>
                      <p className="text-xs text-[#5F5F59] mb-0.5">
                        {isEn ? 'WhatsApp' : 'واتساب'}
                      </p>
                      <div className="flex flex-col items-start gap-0.5">
                        {whatsappNumbers.map((num, idx) => {
                          const waUrl = buildWhatsAppUrl(
                            num,
                            isEn
                              ? `Hello, I have an inquiry for ${settings.companyNameEn}.`
                              : `مرحباً، لدي استفسار لـ ${settings.companyNameAr}.`
                          );
                          return (
                            <a
                              key={`swa-${idx}`}
                              href={waUrl || undefined}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium tabular-nums text-[#2F4838] hover:underline"
                              dir="ltr"
                            >
                              {num}
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {settings.email && (
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#2F4838] mt-1 shrink-0" strokeWidth={1.75} />
                    <div>
                      <p className="text-xs text-[#5F5F59] mb-0.5">{isEn ? 'Email' : 'البريد الإلكتروني'}</p>
                      <a
                        href={`mailto:${settings.email}`}
                        className="font-medium hover:text-[#2F4838]"
                        dir="ltr"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-5 border-t border-[#E2E2DC] flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenRfq}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#141413] text-white text-sm font-medium rounded-sm hover:bg-[#2F4838] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{isEn ? 'Open RFQ & Export A4 PDF' : 'فتح طلب عرض السعر'}</span>
                  <ForwardArrow className="w-4 h-4" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={onOpenCustomItem}
                  className="px-4 py-2.5 bg-white border border-[#E2E2DC] text-[#141413] text-sm font-medium rounded-sm hover:border-[#141413] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isEn ? 'Add Custom Item' : 'إضافة بند مخصص'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

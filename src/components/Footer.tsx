import { Lock, Mail, MessageCircle, Phone, Smartphone } from 'lucide-react';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  getEffectiveMobileNumbers,
  getEffectiveWhatsAppNumbers,
} from '../utils/rfqLogic';
import { CompanySettings, Language, MainCategory } from '../types/store';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  lang: Language;
  settings: CompanySettings;
  mainCategories: MainCategory[];
  isAdmin: boolean;
  onNavigateCategory: (categoryId: string) => void;
  onOpenCustomItem: () => void;
  onOpenAdminEntry: () => void;
}

export function Footer({
  lang,
  settings,
  mainCategories,
  isAdmin,
  onNavigateCategory,
  onOpenCustomItem,
  onOpenAdminEntry,
}: FooterProps) {
  const isEn = lang === 'en';
  const sortedCategories = [...mainCategories].sort((a, b) => a.sortOrder - b.sortOrder);

  const email = settings.email.trim();
  const landline = (settings.landline ?? '').trim();
  const mobileNumbers = getEffectiveMobileNumbers(settings);
  const whatsappNumbers = getEffectiveWhatsAppNumbers(settings);
  const pendingLabel = isEn ? 'Pending update' : 'قيد التحديث';
  const waGreeting = isEn
    ? `Hello, I have an inquiry for ${settings.companyNameEn}.`
    : `مرحباً، لدي استفسار لـ ${settings.companyNameAr}.`;

  return (
    <footer className="bg-[#141413] text-[#F8F8F6] border-t border-white/10">
      <div className="max-w-[1060px] mx-auto px-5 sm:px-8 py-7 lg:py-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 lg:gap-8 items-start">
          {/* Column 1: Compact Brand Summary */}
          <div className="md:col-span-4 space-y-2.5 text-start">
            <BrandLogo
              variant="footer"
              logoSrc={settings.logoImage}
              companyNameAr={settings.companyNameAr}
              companyNameEn={settings.companyNameEn}
              lang={lang}
            />
            <p className="text-xs text-[#F8F8F6]/70 leading-relaxed max-w-[34ch]">
              {isEn ? settings.addressEn : settings.addressAr}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#F8F8F6]/55">
              <span>
                {isEn ? 'Tax Reg: ' : 'السجل الضريبي: '}
                {settings.taxRegNumber || pendingLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {isEn
                  ? `Currency: ${settings.currencyEn}`
                  : `العملة: ${settings.currencyAr}`}
              </span>
            </div>
          </div>

          {/* Column 2: Departments */}
          <div className="md:col-span-3 text-start">
            <h4 className="text-[11px] font-semibold text-[#F8F8F6]/55 mb-3 pb-2 border-b border-white/10">
              {isEn ? 'Departments' : 'الأقسام الرئيسية'}
            </h4>
            <ul className="space-y-2 text-[13px]">
              {sortedCategories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onNavigateCategory(cat.id)}
                    className="text-start text-[#F8F8F6]/85 hover:text-white transition-colors cursor-pointer leading-snug"
                  >
                    {isEn ? cat.nameEn : cat.nameAr}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenCustomItem}
                  className="text-start text-[#F8F8F6]/85 hover:text-white transition-colors cursor-pointer leading-snug"
                >
                  {isEn ? 'Custom RFQ Item' : 'إضافة بند مخصص'}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Official Contact Details (Cleanly Aligned 2x2 Grid) */}
          <div className="md:col-span-5 text-start">
            <h4 className="text-[11px] font-semibold text-[#F8F8F6]/55 mb-3 pb-2 border-b border-white/10">
              {isEn ? 'Official Contact Details' : 'بيانات التواصل الرسمية'}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-[13px]">
              {/* Email */}
              <div className="space-y-0.5 min-w-0">
                <p className="text-[11px] text-[#F8F8F6]/55 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#C5D5CA] shrink-0" strokeWidth={1.75} />
                  <span>{isEn ? 'Email' : 'البريد الإلكتروني'}</span>
                </p>
                {email ? (
                  <a
                    href={`mailto:${email}`}
                    dir="ltr"
                    className="inline-block max-w-full truncate text-[#F8F8F6]/90 hover:text-white transition-colors"
                  >
                    {email}
                  </a>
                ) : (
                  <p className="text-xs text-[#F8F8F6]/45">{pendingLabel}</p>
                )}
              </div>

              {/* Landline */}
              <div className="space-y-0.5 min-w-0">
                <p className="text-[11px] text-[#F8F8F6]/55 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#C5D5CA] shrink-0" strokeWidth={1.75} />
                  <span>{isEn ? 'Landline' : 'التليفون الأرضي'}</span>
                </p>
                {landline ? (
                  buildTelUrl(landline) ? (
                    <a
                      href={buildTelUrl(landline)!}
                      dir="ltr"
                      className="inline-block tabular-nums text-[#F8F8F6]/90 hover:text-white transition-colors"
                    >
                      {landline}
                    </a>
                  ) : (
                    <p dir="ltr" className="tabular-nums text-[#F8F8F6]/90">
                      {landline}
                    </p>
                  )
                ) : (
                  <p className="text-xs text-[#F8F8F6]/45">{pendingLabel}</p>
                )}
              </div>

              {/* Mobile Numbers */}
              <div className="space-y-0.5 min-w-0">
                <p className="text-[11px] text-[#F8F8F6]/55 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#C5D5CA] shrink-0" strokeWidth={1.75} />
                  <span>{isEn ? 'Mobile Numbers' : 'أرقام المحمول'}</span>
                </p>
                {mobileNumbers.length > 0 ? (
                  <ul className="space-y-0.5">
                    {mobileNumbers.map((num, idx) => {
                      const telHref = buildTelUrl(num);
                      return (
                        <li key={`fmob-${idx}`}>
                          {telHref ? (
                            <a
                              href={telHref}
                              dir="ltr"
                              className="inline-block tabular-nums text-[#F8F8F6]/90 hover:text-white transition-colors"
                            >
                              {num}
                            </a>
                          ) : (
                            <span dir="ltr" className="tabular-nums text-[#F8F8F6]/90">
                              {num}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-xs text-[#F8F8F6]/45">{pendingLabel}</p>
                )}
              </div>

              {/* WhatsApp Numbers */}
              <div className="space-y-0.5 min-w-0">
                <p className="text-[11px] text-[#F8F8F6]/55 flex items-center gap-1.5">
                  <MessageCircle
                    className="w-3.5 h-3.5 text-[#C5D5CA] shrink-0"
                    strokeWidth={1.75}
                  />
                  <span>{isEn ? 'WhatsApp' : 'واتساب'}</span>
                </p>
                {whatsappNumbers.length > 0 ? (
                  <ul className="space-y-0.5">
                    {whatsappNumbers.map((num, idx) => {
                      const waHref = buildWhatsAppUrl(num, waGreeting);
                      return (
                        <li key={`fwa-${idx}`}>
                          {waHref ? (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              dir="ltr"
                              className="inline-block tabular-nums text-[#C5D5CA] hover:text-white transition-colors"
                            >
                              {num}
                            </a>
                          ) : (
                            <span dir="ltr" className="tabular-nums text-[#F8F8F6]/90">
                              {num}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-xs text-[#F8F8F6]/45">{pendingLabel}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sleek Aligned Bottom Copyright & Admin Bar */}
        <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-[#F8F8F6]/55">
          <p>
            {isEn
              ? `© 2026 ${settings.companyNameEn}. All rights reserved.`
              : `© 2026 ${settings.companyNameAr}. جميع الحقوق محفوظة.`}
          </p>

          <button
            type="button"
            onClick={onOpenAdminEntry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/20 rounded-sm text-[11px] font-medium text-[#F8F8F6]/90 hover:bg-white hover:text-[#141413] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Lock className="w-3 h-3 shrink-0" />
            <span>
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
    </footer>
  );
}

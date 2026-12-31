import { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react';
import { HERO_HIGHLIGHTS_AR, HERO_HIGHLIGHTS_EN } from '../data/marasiData';
import { CompanySettings, Language } from '../types/store';
import { BrandLogo } from './BrandLogo';
import { SafeImage } from './SafeImage';

interface HeroProps {
  lang: Language;
  settings: CompanySettings;
  onExploreDepartments: () => void;
  onOpenCustomItem: () => void;
}

export function Hero({ lang, settings, onExploreDepartments, onOpenCustomItem }: HeroProps) {
  const isEn = lang === 'en';
  const highlights = isEn ? HERO_HIGHLIGHTS_EN : HERO_HIGHLIGHTS_AR;
  const ForwardArrow = isEn ? ArrowRight : ArrowLeft;
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({
      x: Math.max(-1, Math.min(1, relX)) * -14,
      y: Math.max(-1, Math.min(1, relY)) * -10,
    });
  };

  const handleMouseLeave = () => {
    setParallax({ x: 0, y: 0 });
  };

  const companyName = isEn ? settings.companyNameEn : settings.companyNameAr;
  const address = isEn ? settings.addressEn : settings.addressAr;

  return (
    <section
      id="top"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden bg-[#F8F8F6] min-h-[calc(100vh-62px)] lg:min-h-screen flex items-center"
    >
      {/* Interactive calm industrial watermark backdrop */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="w-full h-full transition-transform duration-500 ease-out"
          style={{
            transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.06)`,
          }}
        >
          <SafeImage
            src={settings.watermarkImage}
            alt=""
            fallbackLabel={companyName}
            loading="eager"
            className="w-full h-full object-cover opacity-[0.16] saturate-[0.3]"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#F8F8F6]/72 via-[#F8F8F6]/62 to-[#F8F8F6]" />
      </div>

      <div className="relative w-full max-w-[1040px] mx-auto px-5 sm:px-10 py-10 lg:py-14 flex flex-col justify-between">
        {/* Centered Calm Hero Lockup: Enlarged Emblem above smaller harmonized Company Name */}
        <div className="max-w-2xl mx-auto text-center flex flex-col items-center">
          <div className="flex flex-col items-center mb-4">
            <div
              data-marasi-hero-logo="true"
              className="-mt-4 -mb-6 sm:-mt-5 sm:-mb-8 transition-transform duration-300 hover:scale-[1.03]"
            >
              <BrandLogo
                variant="hero"
                logoSrc={settings.logoImage}
                companyNameAr={settings.companyNameAr}
                companyNameEn={settings.companyNameEn}
                lang={lang}
              />
            </div>

            <h1
              className="font-display font-bold text-[#141413] leading-[1.3] tracking-[-0.01em]"
              style={{
                fontSize: 'clamp(1.3rem, 2.15vw, 1.85rem)',
                textWrap: 'balance',
              }}
            >
              {companyName}
            </h1>
          </div>

          <p className="text-xs font-medium text-[#5F5F59] mb-4">
            {address}
          </p>

          <p className="text-[15px] sm:text-base text-[#5F5F59] leading-[1.85] max-w-[52ch] mb-8">
            {isEn
              ? 'Your dependable engineering partner for industrial equipment maintenance, precision overhauls, and spare parts supply—built around clear specifications and fast formal quotations.'
              : 'شريككم الهندسي المعتمد في صيانة المعدات الصناعية وتوريد قطع الغيار والخامات المتخصصة — دقة في التنفيذ، ووضوح في التوصيف الفني، وسرعة في إصدار عروض الأسعار الرسمية.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={onExploreDepartments}
              className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#141413] text-white text-sm font-medium rounded-sm hover:bg-[#2F4838] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{isEn ? 'Explore Departments' : 'استعراض الأقسام الرئيسية'}</span>
              <ForwardArrow className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={onOpenCustomItem}
              className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-[#E2E2DC] text-[#141413] text-sm font-medium rounded-sm hover:border-[#141413] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0 text-[#2F4838]" strokeWidth={1.75} />
              <span>{isEn ? 'Add Custom Item' : 'إضافة بند مخصص'}</span>
            </button>
          </div>
        </div>

        {/* Minimal 4-Column Hairline Highlights Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-5 mt-12 pt-7 border-t border-[#E2E2DC]">
          {highlights.map((item) => (
            <div key={item.title}>
              <h2 className="font-sans text-[13px] font-semibold text-[#141413] mb-1">
                {item.title}
              </h2>
              <p className="text-xs text-[#5F5F59] leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

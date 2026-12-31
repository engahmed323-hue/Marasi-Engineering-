import { useEffect, useState } from 'react';
import { Anchor } from 'lucide-react';
import { Language } from '../types/store';

interface BrandLogoProps {
  logoSrc: string;
  companyNameAr: string;
  companyNameEn: string;
  lang: Language;
  variant?: 'header' | 'sidebar' | 'hero' | 'footer' | 'pdf';
}

export function BrandLogo({
  logoSrc,
  companyNameAr,
  companyNameEn,
  lang,
  variant = 'header',
}: BrandLogoProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [logoSrc]);
  const isFooter = variant === 'footer';
  const isHero = variant === 'hero';
  const isPdf = variant === 'pdf';
  const isSidebar = variant === 'sidebar';
  const title = lang === 'en' ? companyNameEn : companyNameAr;

  const sizeClass = isHero
    ? 'w-48 h-48 sm:w-56 sm:h-56 lg:w-64 lg:h-64'
    : isPdf
      ? 'w-20 h-20'
      : isFooter
        ? 'w-14 h-14 sm:w-16 sm:h-16'
        : isSidebar
          ? 'w-11 h-11'
          : 'w-9 h-9 sm:w-11 sm:h-11';

  const iconEl =
    !imgError && logoSrc ? (
      isHero ? (
        <img
          src={logoSrc}
          alt={title}
          onError={() => setImgError(true)}
          className={`${sizeClass} object-contain shrink-0 mix-blend-multiply brightness-[1.12] contrast-[1.18]`}
        />
      ) : isFooter ? (
        <span className="marasi-logo-plate inline-flex items-center justify-center rounded-lg bg-white p-1 shadow-sm shrink-0">
          <img
            src={logoSrc}
            alt={title}
            onError={() => setImgError(true)}
            className={`${sizeClass} object-contain shrink-0 brightness-[1.1] contrast-[1.15]`}
          />
        </span>
      ) : isPdf ? (
        <img
          src={logoSrc}
          alt={title}
          onError={() => setImgError(true)}
          className={`${sizeClass} object-contain shrink-0 brightness-[1.08] contrast-[1.12]`}
        />
      ) : (
        <span className="marasi-logo-plate inline-flex items-center justify-center rounded-md border border-[#E2E2DC] bg-white p-0.5 shrink-0">
          <img
            src={logoSrc}
            alt={title}
            onError={() => setImgError(true)}
            className={`${sizeClass} object-contain shrink-0 brightness-[1.1] contrast-[1.15]`}
          />
        </span>
      )
    ) : (
      <span
        className={`${sizeClass} inline-flex items-center justify-center shrink-0 ${
          isHero
            ? 'rounded-lg border border-[#E2E2DC] bg-white/85 text-[#2F4838]'
            : isFooter
              ? 'rounded-lg bg-white/10 border border-white/20 text-[#C5D5CA]'
              : 'marasi-logo-plate rounded-md bg-white border border-[#E2E2DC] text-[#2F4838]'
        }`}
        aria-hidden="true"
      >
        <Anchor className="w-1/2 h-1/2" strokeWidth={1.75} />
      </span>
    );

  if (isHero || isPdf) {
    return iconEl;
  }

  if (isFooter) {
    return (
      <span className="inline-flex flex-col items-start gap-2.5 select-none">
        {iconEl}
        <span
          className={`font-brand font-semibold leading-snug tracking-tight text-[#F8F8F6] ${
            lang === 'en' ? 'text-sm sm:text-[15px]' : 'text-sm sm:text-base'
          }`}
        >
          {title}
        </span>
      </span>
    );
  }

  if (isSidebar) {
    return (
      <span className="inline-flex items-center gap-3 select-none min-w-0">
        {iconEl}
        <span className="flex flex-col min-w-0">
          <span className="font-brand font-bold text-[19px] leading-tight tracking-tight text-[#141413] truncate">
            {lang === 'en' ? 'Marasi' : 'مراسي'}
          </span>
          <span className="text-[11px] font-medium text-[#5F5F59] leading-snug truncate">
            {lang === 'en' ? 'Engineering & Supplies' : 'للخدمات الهندسية والتوريدات'}
          </span>
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 select-none">
      {iconEl}
      <span
        className={`font-brand font-bold leading-none tracking-tight ${
          lang === 'en'
            ? 'text-[15px] sm:text-lg text-[#141413]'
            : 'text-[17px] sm:text-[20px] text-[#141413]'
        }`}
      >
        <span className="sm:hidden">{lang === 'en' ? 'Marasi' : 'مراسي'}</span>
        <span className="hidden sm:inline">
          {lang === 'en' ? 'Marasi Engineering' : 'مراسي للهندسة والتوريدات'}
        </span>
      </span>
    </span>
  );
}

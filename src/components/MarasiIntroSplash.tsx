import { useCallback, useEffect, useRef, useState } from 'react';
import { Language } from '../types/store';

interface MarasiIntroSplashProps {
  logoSrc: string;
  companyNameAr: string;
  companyNameEn: string;
  lang: Language;
  onComplete: () => void;
}

interface DockTransform {
  x: number;
  y: number;
  scale: number;
}

/**
 * Photorealistic ~4.6s cinematic launch intro using ONLY the real Marasi emblem
 * pixels (zero cartoon shapes):
 * 1) The real metallic globe emerges large and simulates Earth rotation with
 *    perspective turn, internal horizontal surface pan, fine gold meridian sweep,
 *    and spherical specular light sheen.
 * 2) Along the horizon, the real offshore oil rig, cranes, power plant & pylon rise
 *    smoothly into razor-sharp alignment.
 * 3) The real golden left & right hands glide inward from both sides and meet in
 *    a firm handshake with a warm gold pulse halo.
 * 4) The real "Marasi ENGINEERING SERVICES" wordmark unveils beneath, and the
 *    completed emblem smoothly shrinks and docks precisely onto the live Hero logo.
 */
export function MarasiIntroSplash({
  logoSrc,
  companyNameAr,
  companyNameEn,
  lang,
  onComplete,
}: MarasiIntroSplashProps) {
  const [phase, setPhase] = useState<'animate' | 'settle' | 'dock' | 'done'>('animate');
  const [dockTransform, setDockTransform] = useState<DockTransform>({
    x: 0,
    y: -60,
    scale: 0.62,
  });
  const stageRef = useRef<HTMLDivElement>(null);
  const doneCalledRef = useRef(false);

  const finish = useCallback(() => {
    if (doneCalledRef.current) return;
    doneCalledRef.current = true;
    setPhase('done');
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      finish();
      return;
    }

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      finish();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Lock cleanly onto the crisp unmasked real emblem
    const settleTimer = window.setTimeout(() => {
      setPhase('settle');
    }, 3350);

    // Measure live Hero emblem position and shrink/fly straight onto it
    const dockTimer = window.setTimeout(() => {
      const target = document.querySelector('[data-marasi-hero-logo="true"]');
      const stageEl = stageRef.current;

      if (target && stageEl) {
        const targetRect = target.getBoundingClientRect();
        const stageRect = stageEl.getBoundingClientRect();
        if (targetRect.width > 0 && stageRect.width > 0) {
          const targetCx = targetRect.left + targetRect.width / 2;
          const targetCy = targetRect.top + targetRect.height / 2;
          const stageCx = stageRect.left + stageRect.width / 2;
          const stageCy = stageRect.top + stageRect.height / 2;
          setDockTransform({
            x: targetCx - stageCx,
            y: targetCy - stageCy,
            scale: Math.max(0.28, Math.min(0.95, targetRect.width / stageRect.width)),
          });
        }
      }

      setPhase('dock');
    }, 3750);

    const endTimer = window.setTimeout(() => {
      finish();
    }, 4600);

    return () => {
      window.clearTimeout(settleTimer);
      window.clearTimeout(dockTimer);
      window.clearTimeout(endTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [finish]);

  if (phase === 'done') return null;

  const isSettled = phase === 'settle' || phase === 'dock';
  const isDocking = phase === 'dock';
  const title = lang === 'en' ? companyNameEn : companyNameAr;

  return (
    <div
      role="presentation"
      onClick={finish}
      className={`no-print fixed inset-0 z-[120] flex flex-col items-center justify-center px-6 cursor-pointer select-none overflow-hidden transition-opacity duration-[720ms] ease-out ${
        isDocking ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{ backgroundColor: '#FFFFFF' }}
      aria-label={lang === 'en' ? 'Skip intro' : 'تخطي المقدمة'}
    >
      {/* Docking stage container holding the exact real logo layers */}
      <div
        ref={stageRef}
        className="relative flex items-center justify-center will-change-transform transition-transform duration-[780ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"
        style={{
          width: 'min(78vw, 390px)',
          height: 'min(78vw, 390px)',
          transform: isDocking
            ? `translate3d(${dockTransform.x}px, ${dockTransform.y}px, 0) scale(${dockTransform.scale})`
            : 'translate3d(0, 0, 0) scale(1)',
        }}
      >
        {/* Layered photorealistic assembly built exclusively from the real logo */}
        <div
          className={`absolute inset-0 transition-opacity duration-300 ${
            isSettled ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {/* 1. REAL GLOBE rotating in 3D perspective with internal surface pan */}
          <div className="marasi-real-globe absolute inset-0 flex items-center justify-center">
            <div
              className="absolute inset-0"
              style={{
                clipPath: 'circle(29.2% at 50.7% 42.6%)',
              }}
            >
              <img
                src={logoSrc}
                alt=""
                draggable={false}
                className="marasi-globe-pan absolute inset-0 w-full h-full object-contain brightness-[1.12] contrast-[1.14]"
              />

              {/* Subtle spherical specular sheen simulating sunlight on turning Earth */}
              <div
                className="marasi-specular-a pointer-events-none absolute inset-y-0 w-1/3"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,244,214,0.58) 50%, rgba(255,255,255,0) 100%)',
                }}
              />

              {/* Rotating golden meridian shimmer arc */}
              <div
                className="marasi-meridian-ring pointer-events-none absolute rounded-full border border-[#D4A95B]/70"
                style={{
                  left: '21.5%',
                  top: '13.4%',
                  width: '58.4%',
                  height: '58.4%',
                }}
              />
            </div>
          </div>

          {/* 2. REAL OIL RIG, CRANES, POWER PLANT & PYLON rising along the horizon */}
          <div
            className="marasi-rig-layer absolute inset-0"
            style={{
              clipPath: 'inset(26% 18% 42% 18%)',
            }}
          >
            <img
              src={logoSrc}
              alt=""
              draggable={false}
              className="w-full h-full object-contain mix-blend-multiply brightness-[1.12] contrast-[1.14]"
            />
          </div>

          {/* 3a. REAL LEFT GOLDEN HAND gliding inward from left */}
          <div
            className="marasi-hand-real-left absolute inset-0"
            style={{
              clipPath: 'inset(56% 48.2% 28.5% 30%)',
            }}
          >
            <img
              src={logoSrc}
              alt=""
              draggable={false}
              className="w-full h-full object-contain mix-blend-multiply brightness-[1.12] contrast-[1.16]"
            />
          </div>

          {/* 3b. REAL RIGHT GOLDEN HAND gliding inward from right */}
          <div
            className="marasi-hand-real-right absolute inset-0"
            style={{
              clipPath: 'inset(56% 30% 28.5% 48.2%)',
            }}
          >
            <img
              src={logoSrc}
              alt=""
              draggable={false}
              className="w-full h-full object-contain mix-blend-multiply brightness-[1.12] contrast-[1.16]"
            />
          </div>

          {/* Warm gold rim halo right as the two real hands meet */}
          <div
            className="marasi-clasp-glow pointer-events-none absolute rounded-full"
            style={{
              left: '50.6%',
              top: '64.5%',
              width: '28%',
              height: '28%',
              background:
                'radial-gradient(circle, rgba(212,168,83,0.48) 0%, rgba(212,168,83,0.14) 48%, rgba(212,168,83,0) 74%)',
              border: '1px solid rgba(200,161,90,0.62)',
            }}
            aria-hidden="true"
          />

          {/* Metallic gold sweep across the assembled real emblem */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              clipPath: 'circle(31% at 50.6% 42.6%)',
            }}
            aria-hidden="true"
          >
            <div
              className="marasi-specular-b absolute inset-y-0 w-1/3"
              style={{
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,244,214,0.62) 50%, rgba(255,255,255,0) 100%)',
              }}
            />
          </div>

          {/* 4. REAL WORDMARK ("Marasi ENGINEERING SERVICES") smoothly gliding in */}
          <div
            className="marasi-wordmark-layer absolute inset-0"
            style={{
              clipPath: 'inset(72.5% 15% 8% 15%)',
            }}
          >
            <img
              src={logoSrc}
              alt=""
              draggable={false}
              className="w-full h-full object-contain brightness-[1.1] contrast-[1.14]"
            />
          </div>
        </div>

        {/* Crisp unified final real Marasi logo before smoothly shrinking to Hero */}
        <img
          src={logoSrc}
          alt={title}
          draggable={false}
          className={`absolute inset-0 w-full h-full object-contain brightness-[1.1] contrast-[1.14] transition-opacity duration-300 ${
            isSettled ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {/* Subtle Arabic/English company tagline beneath */}
      <div
        className={`marasi-caption-layer mt-3 text-center transition-opacity duration-300 ${
          isDocking ? 'opacity-0' : ''
        }`}
      >
        <p className="font-display font-bold text-lg sm:text-xl text-[#141413] tracking-[-0.01em]">
          {title}
        </p>
        <p className="text-[11px] font-medium text-[#5F5F59] mt-1 tracking-[0.06em]">
          {lang === 'en'
            ? 'TRUST · PRECISION · INDUSTRIAL STRENGTH'
            : 'ثقة · دقة · قوة هندسية متكاملة'}
        </p>
      </div>
    </div>
  );
}

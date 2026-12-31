import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Language } from '../types/store';

interface MarasiIntroSplashProps {
  logoSrc: string;
  companyNameAr: string;
  companyNameEn: string;
  lang: Language;
  enabled?: boolean;
  musicEnabled?: boolean;
  voiceEnabled?: boolean;
  musicVolume?: number;
  voiceVolume?: number;
  durationSec?: number;
  voiceDelaySec?: number;
  customMusicSrc?: string;
  customVoiceSrc?: string;
  onComplete: () => void;
}

interface DockTransform {
  x: number;
  y: number;
  scale: number;
}

const DEFAULT_MUSIC_SRC = './marasi-music.mp3';
const DEFAULT_VOICE_SRC = './marasi-voice.mp3';

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

/**
 * Executive configurable whole-logo cinematic startup intro (2s - 10s):
 * - Enlarged real Marasi emblem spins smoothly dead-center with dual orbital rings,
 *   double metallic gold sheen sweep, and warm handshake spotlight halo.
 * - Independent music and female voiceover tracks with separate admin enable/mute,
 *   volume sliders, start delay, custom uploaded audio, and automatic ducking.
 * - Smoothly shrinks and docks straight onto the Hero logo before revealing the app.
 */
export function MarasiIntroSplash({
  logoSrc,
  companyNameAr,
  companyNameEn,
  lang,
  enabled = true,
  musicEnabled = true,
  voiceEnabled = true,
  musicVolume = 0.85,
  voiceVolume = 1,
  durationSec = 5.5,
  voiceDelaySec = 1.5,
  customMusicSrc,
  customVoiceSrc,
  onComplete,
}: MarasiIntroSplashProps) {
  const [phase, setPhase] = useState<'play' | 'dock' | 'done'>('play');
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [dockTransform, setDockTransform] = useState<DockTransform>({
    x: 0,
    y: -60,
    scale: 0.52,
  });

  const stageRef = useRef<HTMLDivElement>(null);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const voiceTimerRef = useRef<number | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);
  const doneCalledRef = useRef(false);

  const safeDurationSec = clamp(durationSec, 2, 10);
  const safeDurationMs = Math.round(safeDurationSec * 1000);
  const safeMusicVol = clamp(musicVolume, 0, 1);
  const safeVoiceVol = clamp(voiceVolume, 0, 1);
  const safeVoiceDelaySec = clamp(voiceDelaySec, 0, Math.max(0, safeDurationSec - 0.8));

  const shouldPlayMusic = musicEnabled && safeMusicVol > 0;
  const shouldPlayVoice = voiceEnabled && safeVoiceVol > 0;

  const musicSrc =
    customMusicSrc && customMusicSrc.startsWith('data:audio/')
      ? customMusicSrc
      : DEFAULT_MUSIC_SRC;
  const voiceSrc =
    customVoiceSrc && customVoiceSrc.startsWith('data:audio/')
      ? customVoiceSrc
      : DEFAULT_VOICE_SRC;

  const clearTimers = useCallback(() => {
    if (voiceTimerRef.current !== null) {
      window.clearTimeout(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    if (fadeIntervalRef.current !== null) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
  }, []);

  const stopAllAudio = useCallback(() => {
    clearTimers();
    const stopOne = (el: HTMLAudioElement | null) => {
      if (!el) return;
      try {
        el.pause();
        el.currentTime = 0;
      } catch {
        // Ignore teardown errors
      }
    };
    stopOne(musicAudioRef.current);
    stopOne(voiceAudioRef.current);
    musicAudioRef.current = null;
    voiceAudioRef.current = null;
  }, [clearTimers]);

  const fadeOutMusic = useCallback(() => {
    const music = musicAudioRef.current;
    if (!music || music.paused) return;
    if (fadeIntervalRef.current !== null) {
      window.clearInterval(fadeIntervalRef.current);
    }
    const startVol = music.volume;
    const steps = 12;
    let step = 0;
    fadeIntervalRef.current = window.setInterval(() => {
      step += 1;
      const factor = Math.max(0, 1 - step / steps);
      try {
        music.volume = startVol * factor;
      } catch {
        // Ignore volume errors
      }
      if (step >= steps && fadeIntervalRef.current !== null) {
        window.clearInterval(fadeIntervalRef.current);
        fadeIntervalRef.current = null;
        try {
          music.pause();
        } catch {
          // ignore
        }
      }
    }, 55);
  }, []);

  const finish = useCallback(() => {
    if (doneCalledRef.current) return;
    doneCalledRef.current = true;
    stopAllAudio();
    setPhase('done');
    onComplete();
  }, [onComplete, stopAllAudio]);

  const handleEnableAudio = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setAudioBlocked(false);
      const music = musicAudioRef.current;
      const voice = voiceAudioRef.current;
      if (music && shouldPlayMusic) {
        music.currentTime = 0;
        music.volume = safeMusicVol;
        void music.play().catch(() => {
          // ignore
        });
      }
      if (voice && shouldPlayVoice) {
        voice.currentTime = 0;
        voice.volume = safeVoiceVol;
        void voice.play().catch(() => {
          // ignore
        });
      }
    },
    [safeMusicVol, safeVoiceVol, shouldPlayMusic, shouldPlayVoice]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !enabled) {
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

    // Set up independent music & voiceover audio tracks
    let anyBlocked = false;
    const handleBlocked = () => {
      anyBlocked = true;
      setAudioBlocked(true);
    };

    const duckMusic = (ducked: boolean) => {
      const m = musicAudioRef.current;
      if (!m || fadeIntervalRef.current !== null) return;
      try {
        m.volume = ducked ? safeMusicVol * 0.58 : safeMusicVol;
      } catch {
        // ignore
      }
    };

    if (shouldPlayMusic) {
      const music = new Audio(musicSrc);
      music.preload = 'auto';
      music.volume = safeMusicVol;
      musicAudioRef.current = music;
      void music.play().catch(handleBlocked);
    }

    if (shouldPlayVoice) {
      const voice = new Audio(voiceSrc);
      voice.preload = 'auto';
      voice.volume = safeVoiceVol;
      voice.addEventListener('play', () => duckMusic(true));
      voice.addEventListener('ended', () => duckMusic(false));
      voice.addEventListener('pause', () => duckMusic(false));
      voiceAudioRef.current = voice;

      const startVoice = () => {
        if (doneCalledRef.current || !voiceAudioRef.current) return;
        void voiceAudioRef.current.play().catch(() => {
          if (!anyBlocked) handleBlocked();
        });
      };

      if (safeVoiceDelaySec <= 0.05) {
        startVoice();
      } else {
        voiceTimerRef.current = window.setTimeout(
          startVoice,
          Math.round(safeVoiceDelaySec * 1000)
        );
      }
    }

    // Shrink & dock straight onto the live Hero logo ~860ms before the end
    const dockAtMs = Math.max(900, safeDurationMs - 860);
    const dockTimer = window.setTimeout(() => {
      fadeOutMusic();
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
            scale: Math.max(0.24, Math.min(0.85, targetRect.width / stageRect.width)),
          });
        }
      }

      setPhase('dock');
    }, dockAtMs);

    const endTimer = window.setTimeout(() => {
      finish();
    }, safeDurationMs);

    return () => {
      window.clearTimeout(dockTimer);
      window.clearTimeout(endTimer);
      stopAllAudio();
      document.body.style.overflow = prevOverflow;
    };
  }, [
    enabled,
    fadeOutMusic,
    finish,
    musicSrc,
    safeDurationMs,
    safeMusicVol,
    safeVoiceDelaySec,
    safeVoiceVol,
    shouldPlayMusic,
    shouldPlayVoice,
    stopAllAudio,
    voiceSrc,
  ]);

  if (phase === 'done') return null;

  const isDocking = phase === 'dock';
  const title = lang === 'en' ? companyNameEn : companyNameAr;

  // Dynamic motion timings matched smoothly to duration (2s - 10s)
  const spinDur = clamp(safeDurationSec * 0.42, 1.4, 2.8);
  const orbitDur = clamp(safeDurationSec * 0.78, 1.8, 8.2);
  const sheen1Delay = clamp(safeDurationSec * 0.25, 0.5, 1.9);
  const sheen2Delay = clamp(safeDurationSec * 0.52, 1.1, 4.4);
  const handshakeDelay = clamp(
    shouldPlayVoice ? safeVoiceDelaySec : safeDurationSec * 0.3,
    0.4,
    Math.max(0.5, safeDurationSec - 1.5)
  );
  const captionDelay = clamp(safeDurationSec * 0.22, 0.35, 1.5);

  return (
    <div
      role="presentation"
      onClick={finish}
      className={`no-print fixed inset-0 z-[120] flex flex-col items-center justify-center px-6 cursor-pointer select-none overflow-hidden transition-opacity duration-[800ms] ease-out ${
        isDocking ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{ backgroundColor: '#FFFFFF' }}
      aria-label={lang === 'en' ? 'Skip intro' : 'تخطي المقدمة'}
    >
      {/* Dead-center enlarged emblem container that docks cleanly into the Hero logo */}
      <div
        ref={stageRef}
        className="relative flex items-center justify-center will-change-transform transition-transform duration-[860ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"
        style={{
          width: 'min(84vw, 470px)',
          height: 'min(84vw, 470px)',
          transform: isDocking
            ? `translate3d(${dockTransform.x}px, ${dockTransform.y}px, 0) scale(${dockTransform.scale})`
            : 'translate3d(0, 0, 0) scale(1)',
        }}
      >
        {/* Dual counter-rotating precision orbital rings */}
        <div
          className="marasi-intro-orbit-cw pointer-events-none absolute inset-[-7%] rounded-full border border-[#C8A15A]/80"
          style={{ animationDuration: `${orbitDur}s` }}
          aria-hidden="true"
        />
        <div
          className="marasi-intro-orbit-ccw pointer-events-none absolute inset-[-13%] rounded-full border border-[#2F4838]/45"
          style={{ animationDuration: `${orbitDur}s` }}
          aria-hidden="true"
        />

        {/* Whole-logo 3D spin with seamless white background */}
        <div
          className="marasi-intro-spin relative w-full h-full flex items-center justify-center"
          style={{ animationDuration: `${spinDur}s` }}
        >
          <img
            src={logoSrc}
            alt={title}
            className="w-full h-full object-contain mix-blend-multiply brightness-[1.12] contrast-[1.16]"
            draggable={false}
          />

          {/* Double diagonal golden sheen sweeps */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="marasi-intro-sheen absolute inset-y-0 w-1/3"
              style={{
                animationDelay: `${sheen1Delay}s`,
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,242,204,0.72) 50%, rgba(255,255,255,0) 100%)',
              }}
            />
            <div
              className="marasi-intro-sheen-2 absolute inset-y-0 w-1/4"
              style={{
                animationDelay: `${sheen2Delay}s`,
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(248,224,158,0.58) 50%, rgba(255,255,255,0) 100%)',
              }}
            />
          </div>

          {/* Warm gold spotlight pulse highlighting the handshake synchronized with voice */}
          <div
            className="marasi-intro-handshake pointer-events-none absolute rounded-full"
            style={{
              left: '50.7%',
              top: '64.5%',
              width: '36%',
              height: '36%',
              animationDelay: `${handshakeDelay}s`,
              background:
                'radial-gradient(circle, rgba(212,168,83,0.48) 0%, rgba(212,168,83,0.16) 46%, rgba(212,168,83,0) 72%)',
              border: '1.5px solid rgba(200,161,90,0.56)',
            }}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Company title beneath the spinning emblem */}
      <div
        className={`marasi-intro-caption mt-4 text-center transition-opacity duration-300 ${
          isDocking ? 'opacity-0' : ''
        }`}
        style={{ animationDelay: `${captionDelay}s` }}
      >
        <p className="font-display font-bold text-lg sm:text-2xl text-[#141413] tracking-[-0.01em]">
          {title}
        </p>
        <p className="text-[11px] sm:text-xs font-medium text-[#5F5F59] mt-1.5 tracking-[0.06em]">
          {lang === 'en'
            ? 'TRUST · PRECISION · INDUSTRIAL STRENGTH'
            : 'ثقة · دقة · قوة هندسية متكاملة'}
        </p>
      </div>

      {/* Subtle sound button shown ONLY if browser autoplay policy muted audio */}
      {audioBlocked && (shouldPlayMusic || shouldPlayVoice) && !isDocking && (
        <button
          type="button"
          onClick={handleEnableAudio}
          className="fixed bottom-6 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 inline-flex items-center gap-2 px-4 py-2 bg-[#141413]/90 text-white text-xs font-medium rounded-sm hover:bg-[#2F4838] transition-colors shadow-sm cursor-pointer whitespace-nowrap"
        >
          <Volume2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
          <span>{lang === 'en' ? 'Tap for sound' : 'اضغط لتشغيل الصوت'}</span>
        </button>
      )}
    </div>
  );
}

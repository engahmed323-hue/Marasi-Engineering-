import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Language } from '../types/store';
import {
  createIntroAudioPlayer,
  IntroPlaybackController,
} from '../utils/introAudioPlayer';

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

interface PlaybackSnapshot {
  enabled: boolean;
  musicSrc: string | null;
  voiceSrc: string | null;
  musicVolume: number;
  voiceVolume: number;
  durationSec: number;
  voiceDelaySec: number;
}

const DEFAULT_MUSIC_SRC = './marasi-music.mp3';
const DEFAULT_VOICE_SRC = './marasi-voice.mp3';

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

/**
 * Executive configurable whole-logo cinematic startup intro (2s - 10s):
 * - Snapshots its audio/duration settings ONCE on mount so background cloud
 *   refreshes arriving mid-intro NEVER interrupt, restart, or stutter playback.
 * - Uses single-instance Web Audio API (`introAudioPlayer.ts`) for gapless,
 *   stutter-free playback on both desktop browsers and Android WebView APKs.
 */
export function MarasiIntroSplash({
  logoSrc,
  companyNameAr,
  companyNameEn,
  lang,
  enabled = true,
  musicEnabled = true,
  voiceEnabled = false,
  musicVolume = 1,
  voiceVolume = 0,
  durationSec = 6.5,
  voiceDelaySec = 0,
  customMusicSrc,
  customVoiceSrc,
  onComplete,
}: MarasiIntroSplashProps) {
  // Freeze playback settings once per mount so remote Firestore updates cannot restart audio mid-song
  const snapshotRef = useRef<PlaybackSnapshot | null>(null);
  if (!snapshotRef.current) {
    const safeDur = clamp(durationSec, 2, 10);
    const safeMusicVol = clamp(musicVolume, 0, 1);
    const safeVoiceVol = clamp(voiceVolume, 0, 1);
    const safeVoiceDelay = clamp(voiceDelaySec, 0, Math.max(0, safeDur - 0.8));
    snapshotRef.current = {
      enabled,
      musicSrc:
        musicEnabled && safeMusicVol > 0
          ? customMusicSrc && customMusicSrc.startsWith('data:audio/')
            ? customMusicSrc
            : DEFAULT_MUSIC_SRC
          : null,
      voiceSrc:
        voiceEnabled && safeVoiceVol > 0
          ? customVoiceSrc && customVoiceSrc.startsWith('data:audio/')
            ? customVoiceSrc
            : DEFAULT_VOICE_SRC
          : null,
      musicVolume: safeMusicVol,
      voiceVolume: safeVoiceVol,
      durationSec: safeDur,
      voiceDelaySec: safeVoiceDelay,
    };
  }
  const snap = snapshotRef.current;

  const [phase, setPhase] = useState<'play' | 'dock' | 'done'>('play');
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [dockTransform, setDockTransform] = useState<DockTransform>({
    x: 0,
    y: -60,
    scale: 0.52,
  });

  const stageRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<IntroPlaybackController | null>(null);
  const doneCalledRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const stopPlayer = useCallback(() => {
    if (playerRef.current) {
      playerRef.current.stop();
      playerRef.current = null;
    }
  }, []);

  const finish = useCallback(() => {
    if (doneCalledRef.current) return;
    doneCalledRef.current = true;
    stopPlayer();
    setPhase('done');
    onCompleteRef.current();
  }, [stopPlayer]);

  const handleEnableAudio = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const player = playerRef.current;
    if (!player) return;
    void player.unlockAndStart().then((ok) => {
      if (ok) {
        setAudioBlocked(false);
      }
    });
  }, []);

  useEffect(() => {
    const cfg = snapshotRef.current;
    if (typeof window === 'undefined' || !cfg || !cfg.enabled) {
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

    const hasAnyAudio = Boolean(cfg.musicSrc || cfg.voiceSrc);
    if (hasAnyAudio) {
      playerRef.current = createIntroAudioPlayer({
        musicSrc: cfg.musicSrc,
        musicVolume: cfg.musicVolume,
        voiceSrc: cfg.voiceSrc,
        voiceVolume: cfg.voiceVolume,
        voiceDelaySec: cfg.voiceDelaySec,
        onBlocked: () => {
          if (!doneCalledRef.current) {
            setAudioBlocked(true);
          }
        },
        onStarted: () => {
          if (!doneCalledRef.current) {
            setAudioBlocked(false);
          }
        },
      });
    }

    const durationMs = Math.round(cfg.durationSec * 1000);
    const dockAtMs = Math.max(900, durationMs - 860);

    const dockTimer = window.setTimeout(() => {
      playerRef.current?.fadeOut(720);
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
    }, durationMs);

    return () => {
      window.clearTimeout(dockTimer);
      window.clearTimeout(endTimer);
      stopPlayer();
      document.body.style.overflow = prevOverflow;
    };
    // Intentionally run once per mount using frozen snapshotRef so remote cloud updates never stutter/restart audio
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === 'done') return null;

  const isDocking = phase === 'dock';
  const title = lang === 'en' ? companyNameEn : companyNameAr;

  const safeDur = snap.durationSec;
  const spinDur = clamp(safeDur * 0.4, 1.4, 2.8);
  const orbitDur = clamp(safeDur * 0.78, 1.8, 8.2);
  const sheen1Delay = clamp(safeDur * 0.24, 0.5, 1.9);
  const sheen2Delay = clamp(safeDur * 0.52, 1.1, 4.4);
  const handshakeDelay = clamp(
    snap.voiceSrc ? snap.voiceDelaySec : safeDur * 0.3,
    0.4,
    Math.max(0.5, safeDur - 1.5)
  );
  const captionDelay = clamp(safeDur * 0.22, 0.35, 1.5);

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

          {/* Warm gold spotlight pulse highlighting the handshake */}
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
      {audioBlocked && Boolean(snap.musicSrc || snap.voiceSrc) && !isDocking && (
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

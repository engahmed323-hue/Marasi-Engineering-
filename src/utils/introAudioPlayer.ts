/**
 * Single-instance Web Audio API player for the Marasi launch intro.
 *
 * Why this exists:
 * - Decodes MP3/WAV/OGG into memory once via `AudioContext.decodeAudioData` so
 *   Android WebView & mobile browsers play smoothly with zero buffering stutter.
 * - Uses hardware-timed `GainNode` ramps for click-free ducking and fade-out.
 * - Guarantees only ONE intro/preview audio session can ever play at a time,
 *   eliminating overlapping audio sources completely.
 */

export interface IntroPlaybackOptions {
  musicSrc: string | null;
  musicVolume: number;
  voiceSrc: string | null;
  voiceVolume: number;
  voiceDelaySec: number;
  onBlocked: () => void;
  onStarted: () => void;
}

export interface IntroPlaybackController {
  unlockAndStart: () => Promise<boolean>;
  fadeOut: (fadeMs?: number) => void;
  stop: () => void;
}

type AudioContextCtor = typeof AudioContext;

let sharedCtx: AudioContext | null = null;
let activeCleanup: (() => void) | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  const Ctor = w.AudioContext || w.webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx || sharedCtx.state === 'closed') {
    sharedCtx = new Ctor();
  }
  return sharedCtx;
}

/**
 * Stops any currently playing intro or Admin audio preview immediately.
 */
export function stopActiveIntroAudio(): void {
  if (activeCleanup) {
    const cleanup = activeCleanup;
    activeCleanup = null;
    cleanup();
  }
}

/**
 * Registers an external cleanup callback (e.g., Admin single-clip test player)
 * so it can never overlap with the intro splash or another test clip.
 */
export function registerExclusiveAudio(cleanup: () => void): void {
  stopActiveIntroAudio();
  activeCleanup = cleanup;
}

async function fetchAsArrayBuffer(src: string): Promise<ArrayBuffer> {
  if (src.startsWith('data:')) {
    const commaIdx = src.indexOf(',');
    if (commaIdx === -1) throw new Error('Invalid data URL');
    const b64 = src.slice(commaIdx + 1);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes.buffer;
  }
  const res = await fetch(src, { cache: 'force-cache' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.arrayBuffer();
}

export function createIntroAudioPlayer(opts: IntroPlaybackOptions): IntroPlaybackController {
  stopActiveIntroAudio();

  let disposed = false;
  let fading = false;
  let fallbackMusic: HTMLAudioElement | null = null;
  let fallbackVoice: HTMLAudioElement | null = null;
  let fallbackVoiceTimer: number | null = null;
  let fallbackFadeTimer: number | null = null;
  let musicSource: AudioBufferSourceNode | null = null;
  let voiceSource: AudioBufferSourceNode | null = null;
  let musicGain: GainNode | null = null;
  let voiceGain: GainNode | null = null;
  let musicBuffer: AudioBuffer | null = null;
  let voiceBuffer: AudioBuffer | null = null;
  let buffersPromise: Promise<boolean> | null = null;
  let started = false;

  const hasMusic = Boolean(opts.musicSrc && opts.musicVolume > 0);
  const hasVoice = Boolean(opts.voiceSrc && opts.voiceVolume > 0);

  const stopSources = () => {
    if (fallbackVoiceTimer !== null) {
      window.clearTimeout(fallbackVoiceTimer);
      fallbackVoiceTimer = null;
    }
    if (fallbackFadeTimer !== null) {
      window.clearInterval(fallbackFadeTimer);
      fallbackFadeTimer = null;
    }
    if (musicSource) {
      try {
        musicSource.stop();
        musicSource.disconnect();
      } catch {
        // ignore
      }
      musicSource = null;
    }
    if (voiceSource) {
      try {
        voiceSource.stop();
        voiceSource.disconnect();
      } catch {
        // ignore
      }
      voiceSource = null;
    }
    if (musicGain) {
      try {
        musicGain.disconnect();
      } catch {
        // ignore
      }
      musicGain = null;
    }
    if (voiceGain) {
      try {
        voiceGain.disconnect();
      } catch {
        // ignore
      }
      voiceGain = null;
    }
    if (fallbackMusic) {
      try {
        fallbackMusic.pause();
        fallbackMusic.currentTime = 0;
        fallbackMusic.src = '';
      } catch {
        // ignore
      }
      fallbackMusic = null;
    }
    if (fallbackVoice) {
      try {
        fallbackVoice.pause();
        fallbackVoice.currentTime = 0;
        fallbackVoice.src = '';
      } catch {
        // ignore
      }
      fallbackVoice = null;
    }
  };

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    stopSources();
    if (activeCleanup === cleanup) {
      activeCleanup = null;
    }
  };

  activeCleanup = cleanup;

  const loadBuffers = async (ctx: AudioContext): Promise<boolean> => {
    try {
      const decodeOne = async (src: string): Promise<AudioBuffer> => {
        const ab = await fetchAsArrayBuffer(src);
        // Copy buffer since decodeAudioData detaches it on some WebKit versions
        return await ctx.decodeAudioData(ab.slice(0));
      };
      const [mBuf, vBuf] = await Promise.all([
        hasMusic && opts.musicSrc ? decodeOne(opts.musicSrc) : Promise.resolve(null),
        hasVoice && opts.voiceSrc ? decodeOne(opts.voiceSrc) : Promise.resolve(null),
      ]);
      if (disposed) return false;
      musicBuffer = mBuf;
      voiceBuffer = vBuf;
      return Boolean(mBuf || vBuf);
    } catch {
      return false;
    }
  };

  const startWebAudio = async (fromGesture: boolean): Promise<boolean> => {
    if (disposed || started) return started;
    if (!hasMusic && !hasVoice) return true;

    const ctx = getAudioContext();
    if (!ctx) return false;

    if (!buffersPromise) {
      buffersPromise = loadBuffers(ctx);
    }
    const decoded = await buffersPromise;
    if (disposed) return false;
    if (!decoded) {
      // Fall back cleanly to HTMLAudioElement if Web Audio decoding fails
      return startHtmlAudioFallback();
    }

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Autoplay policy blocked resume
      }
    }

    if (disposed) return false;
    if (ctx.state !== 'running') {
      if (!fromGesture) {
        opts.onBlocked();
      }
      return false;
    }

    // Double-check no earlier instance slipped through
    stopSources();
    started = true;

    const now = ctx.currentTime + 0.03;

    if (musicBuffer && hasMusic) {
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = musicBuffer;
      gain.gain.setValueAtTime(opts.musicVolume, now);

      // Sample-accurate smooth ducking ONLY when voiceover is also enabled
      if (voiceBuffer && hasVoice) {
        const delay = Math.max(0, opts.voiceDelaySec);
        const vStart = now + delay;
        const vEnd = vStart + voiceBuffer.duration;
        const duckVol = opts.musicVolume * 0.56;
        gain.gain.setValueAtTime(opts.musicVolume, Math.max(now, vStart - 0.12));
        gain.gain.linearRampToValueAtTime(duckVol, vStart + 0.08);
        gain.gain.setValueAtTime(duckVol, vEnd);
        gain.gain.linearRampToValueAtTime(opts.musicVolume, vEnd + 0.25);
      }

      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      musicSource = src;
      musicGain = gain;
    }

    if (voiceBuffer && hasVoice) {
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = voiceBuffer;
      gain.gain.setValueAtTime(opts.voiceVolume, now);
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(now + Math.max(0, opts.voiceDelaySec));
      voiceSource = src;
      voiceGain = gain;
    }

    opts.onStarted();
    return true;
  };

  const startHtmlAudioFallback = async (): Promise<boolean> => {
    if (disposed || started) return started;
    stopSources();

    let blocked = false;
    if (hasMusic && opts.musicSrc) {
      const m = new Audio(opts.musicSrc);
      m.preload = 'auto';
      m.volume = Math.max(0, Math.min(1, opts.musicVolume));
      fallbackMusic = m;
      try {
        await m.play();
      } catch {
        blocked = true;
      }
    }

    if (disposed) {
      stopSources();
      return false;
    }

    if (hasVoice && opts.voiceSrc) {
      const v = new Audio(opts.voiceSrc);
      v.preload = 'auto';
      v.volume = Math.max(0, Math.min(1, opts.voiceVolume));
      fallbackVoice = v;
      const playVoice = () => {
        if (disposed || !fallbackVoice) return;
        void fallbackVoice.play().catch(() => {
          opts.onBlocked();
        });
      };
      if (opts.voiceDelaySec <= 0.05) {
        playVoice();
      } else {
        fallbackVoiceTimer = window.setTimeout(
          playVoice,
          Math.round(opts.voiceDelaySec * 1000)
        );
      }
    }

    if (blocked) {
      opts.onBlocked();
      return false;
    }

    started = true;
    opts.onStarted();
    return true;
  };

  const fadeOut = (fadeMs = 650) => {
    if (disposed || fading) return;
    fading = true;

    const ctx = sharedCtx;
    if (ctx && ctx.state === 'running' && (musicGain || voiceGain)) {
      const now = ctx.currentTime;
      const end = now + fadeMs / 1000;
      if (musicGain) {
        try {
          musicGain.gain.cancelScheduledValues(now);
          musicGain.gain.setValueAtTime(musicGain.gain.value, now);
          musicGain.gain.linearRampToValueAtTime(0.0001, end);
        } catch {
          // ignore
        }
      }
      if (voiceGain) {
        try {
          voiceGain.gain.cancelScheduledValues(now);
          voiceGain.gain.setValueAtTime(voiceGain.gain.value, now);
          voiceGain.gain.linearRampToValueAtTime(0.0001, end);
        } catch {
          // ignore
        }
      }
      return;
    }

    if (fallbackMusic && !fallbackMusic.paused) {
      const startVol = fallbackMusic.volume;
      const steps = 12;
      let step = 0;
      fallbackFadeTimer = window.setInterval(() => {
        step += 1;
        const factor = Math.max(0, 1 - step / steps);
        if (fallbackMusic) {
          try {
            fallbackMusic.volume = startVol * factor;
          } catch {
            // ignore
          }
        }
        if (step >= steps && fallbackFadeTimer !== null) {
          window.clearInterval(fallbackFadeTimer);
          fallbackFadeTimer = null;
          if (fallbackMusic) {
            try {
              fallbackMusic.pause();
            } catch {
              // ignore
            }
          }
        }
      }, Math.max(25, Math.round(fadeMs / steps)));
    }
  };

  // Start immediately on creation (without throwing)
  if (hasMusic || hasVoice) {
    void startWebAudio(false);
  }

  return {
    unlockAndStart: () => startWebAudio(true),
    fadeOut,
    stop: cleanup,
  };
}

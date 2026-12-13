export type SoundEffect =
  | 'chop'
  | 'fall'
  | 'hop'
  | 'slide'
  | 'domino'
  | 'slice'
  | 'crunch'
  | 'loony'
  | 'color'
  | 'take'
  | 'split'
  | 'switch'
  | 'coin'
  | 'line'
  | 'box'
  | 'sprout'
  | 'mint'
  | 'step'
  | 'stone'
  | 'ball-jump'
  | 'peg-jump'
  | 'cube-twist'
  | 'hanoi-disk'
  | 'ring-clink'
  | 'blocked'
  | 'life-tick'
  | 'win'
  | 'lose'
  | 'draw'
  | 'correct'
  | 'wrong'
  | 'undo'
  | 'reset'
  | 'select';

export const ALL_SOUND_EFFECTS: readonly SoundEffect[] = [
  'chop',
  'fall',
  'hop',
  'slide',
  'domino',
  'slice',
  'crunch',
  'loony',
  'color',
  'take',
  'split',
  'switch',
  'coin',
  'line',
  'box',
  'sprout',
  'mint',
  'step',
  'stone',
  'ball-jump',
  'peg-jump',
  'cube-twist',
  'hanoi-disk',
  'ring-clink',
  'blocked',
  'life-tick',
  'win',
  'lose',
  'draw',
  'correct',
  'wrong',
  'undo',
  'reset',
  'select',
] as const;

export interface PlaySoundOptions {
  actor?: 'user' | 'ai';
  pitch?: number;
  count?: number;
  delayMs?: number;
}

export type OutcomeSound = 'win' | 'lose' | 'draw';

const STORAGE_KEY = 'winning-ways-sound';
const PENTATONIC_RATIOS = [1, 1.122, 1.26, 1.498, 1.682] as const;

let cachedMuted: boolean | null = null;
let cachedCtx: AudioContext | null = null;
let customFactory: (() => AudioContext) | null = null;
let lifeStepIndex = 0;

const listeners = new Set<(muted: boolean) => void>();
const lastPlayedAt = new Map<SoundEffect, number>();
const noiseBuffers = new WeakMap<AudioContext, AudioBuffer>();

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      return (globalThis as { localStorage?: Storage }).localStorage ?? null;
    }
  } catch {
    // Storage access may be blocked in restricted browser contexts.
  }
  return null;
}

export function isSoundMuted(): boolean {
  if (cachedMuted !== null) return cachedMuted;
  try {
    const stored = getStorage()?.getItem(STORAGE_KEY);
    cachedMuted = stored === 'off';
  } catch {
    cachedMuted = false;
  }
  return cachedMuted;
}

export function setSoundMuted(muted: boolean): void {
  cachedMuted = muted;
  try {
    getStorage()?.setItem(STORAGE_KEY, muted ? 'off' : 'on');
  } catch {
    // Ignore storage write errors.
  }
  listeners.forEach((fn) => fn(muted));
}

export function toggleSoundMuted(): boolean {
  const next = !isSoundMuted();
  setSoundMuted(next);
  return next;
}

export function subscribeSoundMuted(listener: (muted: boolean) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Classifies an engine winner banner into 'win', 'lose', or 'draw'.
 */
export function classifyOutcome(winnerText: string, vsAI?: boolean): OutcomeSound {
  if (/\b(draw|tie)\b/i.test(winnerText)) return 'draw';
  if (/^no jumps remaining/i.test(winnerText)) return 'lose';
  if (
    vsAI &&
    (/^(Right\b|Player 2\b|Hare\b|Geese\b)/i.test(winnerText) ||
      /\b(Right|Player 2|Hare|Geese)\s+wins?\b/i.test(winnerText))
  ) {
    return 'lose';
  }
  return 'win';
}

export function setAudioContextFactory(factory: (() => AudioContext) | null): void {
  customFactory = factory;
  cachedCtx = null;
}

export function resetSoundEngineForTests(): void {
  cachedMuted = null;
  cachedCtx = null;
  customFactory = null;
  lifeStepIndex = 0;
  lastPlayedAt.clear();
  listeners.clear();
}

function getAudioContext(): AudioContext | null {
  if (cachedCtx && cachedCtx.state !== 'closed') {
    if (cachedCtx.state === 'suspended') {
      cachedCtx.resume?.().catch(() => {});
    }
    return cachedCtx;
  }
  try {
    if (customFactory) {
      cachedCtx = customFactory();
    } else if (typeof window !== 'undefined') {
      const Ctor =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      cachedCtx = new Ctor();
    } else {
      return null;
    }
    if (cachedCtx && cachedCtx.state === 'suspended') {
      cachedCtx.resume?.().catch(() => {});
    }
    return cachedCtx;
  } catch {
    return null;
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
  const existing = noiseBuffers.get(ctx);
  if (existing) return existing;
  try {
    const sampleRate = ctx.sampleRate || 44100;
    const length = Math.max(1, Math.floor(sampleRate * 0.5));
    const buf = ctx.createBuffer(1, length, sampleRate);
    const data = buf.getChannelData?.(0);
    if (data) {
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    noiseBuffers.set(ctx, buf);
    return buf;
  } catch {
    return null;
  }
}

interface ToneSpec {
  type?: OscillatorType;
  startFreq: number;
  endFreq?: number;
  peakGain: number;
  durationSec: number;
  attackSec?: number;
  startTime: number;
}

function scheduleTone(ctx: AudioContext, spec: ToneSpec): void {
  const {
    type = 'sine',
    startFreq,
    endFreq = startFreq,
    peakGain,
    durationSec,
    attackSec = 0.004,
    startTime,
  } = spec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const f0 = Math.max(20, startFreq);
  const f1 = Math.max(20, endFreq);
  const atk = Math.min(attackSec, durationSec * 0.4);
  const peak = Math.max(0.0005, peakGain);

  osc.type = type;
  osc.frequency.setValueAtTime(f0, startTime);
  if (Math.abs(f1 - f0) > 0.1) {
    osc.frequency.exponentialRampToValueAtTime(f1, startTime + durationSec);
  }

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peak, startTime + atk);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + durationSec + 0.01);
}

interface NoiseSpec {
  filterType: BiquadFilterType;
  startFreq: number;
  endFreq?: number;
  q?: number;
  peakGain: number;
  durationSec: number;
  attackSec?: number;
  startTime: number;
}

function scheduleNoise(ctx: AudioContext, spec: NoiseSpec): void {
  const buffer = getNoiseBuffer(ctx);
  if (!buffer) return;
  const {
    filterType,
    startFreq,
    endFreq = startFreq,
    q = 2,
    peakGain,
    durationSec,
    attackSec = 0.003,
    startTime,
  } = spec;

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  const f0 = Math.max(40, startFreq);
  const f1 = Math.max(40, endFreq);
  filter.frequency.setValueAtTime(f0, startTime);
  if (Math.abs(f1 - f0) > 1) {
    filter.frequency.exponentialRampToValueAtTime(f1, startTime + durationSec);
  }
  filter.Q.setValueAtTime(q, startTime);

  const gain = ctx.createGain();
  const atk = Math.min(attackSec, durationSec * 0.4);
  const peak = Math.max(0.0005, peakGain);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peak, startTime + atk);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(startTime);
  src.stop(startTime + durationSec + 0.01);
}

function scheduleChimeChord(
  ctx: AudioContext,
  notes: readonly number[],
  spacingSec: number,
  t0: number,
  pitchScale: number,
  gainScale: number,
  type: OscillatorType,
  noteDurationSec: number,
  peakGain: number
): void {
  notes.forEach((freq, idx) => {
    scheduleTone(ctx, {
      type,
      startFreq: freq * pitchScale,
      peakGain: peakGain * gainScale,
      durationSec: noteDurationSec,
      startTime: t0 + idx * spacingSec,
    });
  });
}

function synthesizeEffect(
  ctx: AudioContext,
  effect: SoundEffect,
  t0: number,
  pitchScale: number,
  gainScale: number,
  count: number
): void {
  const f = (hz: number) => hz * pitchScale;
  const g = (amp: number) => amp * gainScale;

  switch (effect) {
    case 'chop':
      scheduleNoise(ctx, {
        filterType: 'bandpass',
        startFreq: f(1800),
        q: 2.5,
        peakGain: g(0.22),
        durationSec: 0.045,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'triangle',
        startFreq: f(420),
        endFreq: f(140),
        peakGain: g(0.2),
        durationSec: 0.08,
        startTime: t0,
      });
      break;

    case 'fall': {
      const steps = Math.max(1, Math.min(count, 5));
      for (let i = 0; i < steps; i++) {
        const base = 320 - i * 32;
        scheduleTone(ctx, {
          type: 'triangle',
          startFreq: f(base),
          endFreq: f(base * 0.56),
          peakGain: g(0.18 * (1 - i * 0.1)),
          durationSec: 0.065,
          startTime: t0 + i * 0.042,
        });
      }
      break;
    }

    case 'hop':
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(280),
        endFreq: f(520),
        peakGain: g(0.2),
        durationSec: 0.055,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(520),
        endFreq: f(390),
        peakGain: g(0.14),
        durationSec: 0.055,
        startTime: t0 + 0.05,
      });
      break;

    case 'slide':
      scheduleNoise(ctx, {
        filterType: 'bandpass',
        startFreq: f(600),
        endFreq: f(1100),
        q: 3,
        peakGain: g(0.14),
        durationSec: 0.095,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(240),
        endFreq: f(310),
        peakGain: g(0.15),
        durationSec: 0.09,
        startTime: t0,
      });
      break;

    case 'domino':
      scheduleTone(ctx, {
        type: 'triangle',
        startFreq: f(260),
        endFreq: f(120),
        peakGain: g(0.24),
        durationSec: 0.07,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(680),
        endFreq: f(440),
        peakGain: g(0.14),
        durationSec: 0.045,
        startTime: t0,
      });
      scheduleNoise(ctx, {
        filterType: 'highpass',
        startFreq: f(1400),
        peakGain: g(0.14),
        durationSec: 0.022,
        startTime: t0,
      });
      break;

    case 'slice': {
      const slices = Math.max(1, Math.min(count, 3));
      for (let i = 0; i < slices; i++) {
        const dt = i * 0.04;
        scheduleNoise(ctx, {
          filterType: 'bandpass',
          startFreq: f(2400),
          endFreq: f(900),
          q: 2,
          peakGain: g(0.18),
          durationSec: 0.11,
          startTime: t0 + dt,
        });
        scheduleTone(ctx, {
          type: 'sine',
          startFreq: f(950),
          endFreq: f(420),
          peakGain: g(0.12),
          durationSec: 0.06,
          startTime: t0 + dt,
        });
      }
      break;
    }

    case 'crunch':
      scheduleNoise(ctx, {
        filterType: 'bandpass',
        startFreq: f(1500),
        endFreq: f(700),
        q: 1.8,
        peakGain: g(0.22),
        durationSec: 0.04,
        startTime: t0,
      });
      scheduleNoise(ctx, {
        filterType: 'bandpass',
        startFreq: f(1250),
        endFreq: f(620),
        q: 1.8,
        peakGain: g(0.19),
        durationSec: 0.04,
        startTime: t0 + 0.04,
      });
      scheduleTone(ctx, {
        type: 'triangle',
        startFreq: f(150),
        endFreq: f(75),
        peakGain: g(0.22),
        durationSec: 0.085,
        startTime: t0,
      });
      break;

    case 'loony':
      scheduleTone(ctx, {
        type: 'sawtooth',
        startFreq: f(360),
        endFreq: f(240),
        peakGain: g(0.15),
        durationSec: 0.11,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'triangle',
        startFreq: f(255),
        endFreq: f(150),
        peakGain: g(0.2),
        durationSec: 0.135,
        startTime: t0 + 0.105,
      });
      break;

    case 'color':
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(340),
        endFreq: f(560),
        peakGain: g(0.2),
        durationSec: 0.065,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(180),
        endFreq: f(120),
        peakGain: g(0.13),
        durationSec: 0.085,
        startTime: t0 + 0.015,
      });
      break;

    case 'take':
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(580),
        endFreq: f(340),
        peakGain: g(0.2),
        durationSec: 0.075,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(1160),
        endFreq: f(880),
        peakGain: g(0.08),
        durationSec: 0.045,
        startTime: t0,
      });
      break;

    case 'split':
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(520),
        endFreq: f(320),
        peakGain: g(0.18),
        durationSec: 0.06,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(660),
        endFreq: f(430),
        peakGain: g(0.18),
        durationSec: 0.065,
        startTime: t0 + 0.045,
      });
      break;

    case 'switch':
      scheduleNoise(ctx, {
        filterType: 'highpass',
        startFreq: f(2200),
        peakGain: g(0.14),
        durationSec: 0.018,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(660),
        endFreq: f(880),
        peakGain: g(0.18),
        durationSec: 0.085,
        startTime: t0,
      });
      break;

    case 'coin': {
      const flips = Math.max(1, Math.min(count, 4));
      for (let i = 0; i < flips; i++) {
        const dt = i * 0.045;
        const stepPitch = 1 + i * 0.05;
        scheduleTone(ctx, {
          type: 'sine',
          startFreq: f(1760 * stepPitch),
          peakGain: g(0.14),
          durationSec: 0.14,
          startTime: t0 + dt,
        });
        scheduleTone(ctx, {
          type: 'sine',
          startFreq: f(2637 * stepPitch),
          peakGain: g(0.1),
          durationSec: 0.12,
          startTime: t0 + dt,
        });
      }
      break;
    }

    case 'line':
      scheduleNoise(ctx, {
        filterType: 'bandpass',
        startFreq: f(1600),
        q: 2.2,
        peakGain: g(0.15),
        durationSec: 0.035,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(520),
        endFreq: f(460),
        peakGain: g(0.11),
        durationSec: 0.04,
        startTime: t0,
      });
      break;

    case 'box': {
      const notes = count >= 2 ? [523.25, 659.25, 783.99] : [523.25, 783.99];
      scheduleChimeChord(ctx, notes, 0.045, t0, pitchScale, gainScale, 'triangle', 0.16, 0.18);
      break;
    }

    case 'sprout':
      scheduleTone(ctx, {
        type: 'triangle',
        startFreq: f(260),
        endFreq: f(480),
        peakGain: g(0.19),
        durationSec: 0.12,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(720),
        endFreq: f(860),
        peakGain: g(0.11),
        durationSec: 0.09,
        startTime: t0 + 0.035,
      });
      break;

    case 'mint':
      scheduleNoise(ctx, {
        filterType: 'highpass',
        startFreq: f(2600),
        peakGain: g(0.16),
        durationSec: 0.025,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(1320),
        peakGain: g(0.17),
        durationSec: 0.18,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(1985),
        peakGain: g(0.11),
        durationSec: 0.15,
        startTime: t0,
      });
      break;

    case 'step': {
      const steps = Math.max(1, Math.min(count, 3));
      for (let i = 0; i < steps; i++) {
        const dt = i * 0.055;
        scheduleTone(ctx, {
          type: 'triangle',
          startFreq: f(220),
          endFreq: f(105),
          peakGain: g(0.21),
          durationSec: 0.07,
          startTime: t0 + dt,
        });
        scheduleTone(ctx, {
          type: 'sine',
          startFreq: f(440),
          endFreq: f(310),
          peakGain: g(0.09),
          durationSec: 0.03,
          startTime: t0 + dt,
        });
      }
      break;
    }

    case 'stone':
      scheduleNoise(ctx, {
        filterType: 'bandpass',
        startFreq: f(2600),
        q: 4,
        peakGain: g(0.18),
        durationSec: 0.025,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(780),
        endFreq: f(260),
        peakGain: g(0.22),
        durationSec: 0.06,
        startTime: t0,
      });
      break;

    case 'ball-jump': {
      const boost = 1 + Math.min(Math.max(count, 1) - 1, 4) * 0.06;
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(160 * boost),
        endFreq: f(460 * boost),
        peakGain: g(0.22),
        durationSec: 0.12,
        startTime: t0,
      });
      break;
    }

    case 'peg-jump':
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(300),
        endFreq: f(460),
        peakGain: g(0.18),
        durationSec: 0.065,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(540),
        endFreq: f(280),
        peakGain: g(0.18),
        durationSec: 0.065,
        startTime: t0 + 0.055,
      });
      break;

    case 'cube-twist': {
      const turns = Math.max(1, Math.min(count, 5));
      for (let i = 0; i < turns; i++) {
        const dt = i * 0.048;
        scheduleNoise(ctx, {
          filterType: 'bandpass',
          startFreq: f(1950),
          q: 3,
          peakGain: g(0.17),
          durationSec: 0.032,
          startTime: t0 + dt,
        });
        scheduleTone(ctx, {
          type: 'triangle',
          startFreq: f(900),
          endFreq: f(520),
          peakGain: g(0.12),
          durationSec: 0.03,
          startTime: t0 + dt,
        });
      }
      break;
    }

    case 'hanoi-disk':
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(360),
        endFreq: f(290),
        peakGain: g(0.22),
        durationSec: 0.13,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(540),
        endFreq: f(480),
        peakGain: g(0.11),
        durationSec: 0.1,
        startTime: t0,
      });
      break;

    case 'ring-clink':
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(1480),
        peakGain: g(0.15),
        durationSec: 0.15,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(2217),
        peakGain: g(0.1),
        durationSec: 0.13,
        startTime: t0,
      });
      break;

    case 'blocked':
      scheduleNoise(ctx, {
        filterType: 'bandpass',
        startFreq: f(520),
        q: 2.2,
        peakGain: g(0.16),
        durationSec: 0.042,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'triangle',
        startFreq: f(175),
        endFreq: f(92),
        peakGain: g(0.2),
        durationSec: 0.08,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'triangle',
        startFreq: f(142),
        endFreq: f(82),
        peakGain: g(0.14),
        durationSec: 0.075,
        startTime: t0 + 0.068,
      });
      break;

    case 'life-tick':
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(523.25),
        peakGain: g(0.075),
        durationSec: 0.065,
        startTime: t0,
      });
      break;

    case 'win':
      scheduleChimeChord(ctx, [523.25, 659.25, 783.99, 1046.5], 0.085, t0, pitchScale, gainScale, 'triangle', 0.24, 0.22);
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(2093),
        peakGain: g(0.09),
        durationSec: 0.28,
        startTime: t0 + 0.255,
      });
      break;

    case 'lose':
      scheduleChimeChord(ctx, [392, 311.13, 261.63], 0.11, t0, pitchScale, gainScale, 'triangle', 0.2, 0.19);
      break;

    case 'draw':
      scheduleChimeChord(ctx, [392, 440], 0.1, t0, pitchScale, gainScale, 'sine', 0.18, 0.17);
      break;

    case 'correct':
      scheduleChimeChord(ctx, [659.25, 987.77], 0.075, t0, pitchScale, gainScale, 'sine', 0.16, 0.2);
      break;

    case 'wrong':
      scheduleChimeChord(ctx, [220, 185], 0.085, t0, pitchScale, gainScale, 'triangle', 0.13, 0.19);
      break;

    case 'undo':
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(480),
        endFreq: f(280),
        peakGain: g(0.16),
        durationSec: 0.075,
        startTime: t0,
      });
      break;

    case 'reset':
      scheduleNoise(ctx, {
        filterType: 'bandpass',
        startFreq: f(1100),
        endFreq: f(1700),
        q: 2,
        peakGain: g(0.12),
        durationSec: 0.09,
        startTime: t0,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(360),
        endFreq: f(500),
        peakGain: g(0.15),
        durationSec: 0.11,
        startTime: t0 + 0.015,
      });
      break;

    case 'select':
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: f(620),
        endFreq: f(760),
        peakGain: g(0.09),
        durationSec: 0.035,
        startTime: t0,
      });
      break;
  }
}

/**
 * Plays a synthesized Web Audio effect if sound is enabled and Web Audio is available.
 * Safe in SSR, test, and muted contexts.
 */
export function playSound(effect: SoundEffect, opts?: PlaySoundOptions): void {
  if (isSoundMuted()) return;

  const delayMs = Math.max(0, opts?.delayMs ?? 0);
  const now = Date.now();
  const minCooldown = effect === 'life-tick' ? 140 : 20;
  if (delayMs === 0) {
    const prev = lastPlayedAt.get(effect);
    if (prev !== undefined && now - prev < minCooldown) {
      return;
    }
    lastPlayedAt.set(effect, now);
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  const isAI = opts?.actor === 'ai';
  const gainScale = isAI ? 0.82 : 1;
  let pitchScale = (opts?.pitch ?? 1) * (isAI ? 0.9 : 1);
  if (effect === 'life-tick' && opts?.pitch === undefined) {
    const ratio = PENTATONIC_RATIOS[lifeStepIndex % PENTATONIC_RATIOS.length];
    lifeStepIndex += 1;
    pitchScale *= ratio;
  }

  const count = opts?.count ?? 1;
  const t0 = (ctx.currentTime || 0) + delayMs / 1000;

  try {
    synthesizeEffect(ctx, effect, t0, pitchScale, gainScale, count);
  } catch {
    // Ignore audio graph errors in restricted/mocked runtimes.
  }
}

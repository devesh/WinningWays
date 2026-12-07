import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import {
  ALL_SOUND_EFFECTS,
  classifyOutcome,
  isSoundMuted,
  playSound,
  resetSoundEngineForTests,
  setAudioContextFactory,
  setSoundMuted,
  subscribeSoundMuted,
  toggleSoundMuted,
} from './soundEngine';

interface ParamRecord {
  initial?: number;
  ramps: Array<{ kind: 'exp' | 'lin'; value: number; time: number }>;
}

interface MockAudioRecorder {
  resumeCalls: number;
  oscillators: Array<{
    type: OscillatorType;
    frequency: ParamRecord;
    startTime: number | null;
    stopTime: number | null;
  }>;
  gains: Array<ParamRecord>;
  sources: Array<{
    startTime: number | null;
    stopTime: number | null;
    hasBuffer: boolean;
  }>;
}

function makeParamSpy(): AudioParam & ParamRecord {
  const rec: ParamRecord & {
    value: number;
    setValueAtTime: (v: number, t: number) => AudioParam;
    linearRampToValueAtTime: (v: number, t: number) => AudioParam;
    exponentialRampToValueAtTime: (v: number, t: number) => AudioParam;
  } = {
    value: 0,
    ramps: [],
    setValueAtTime(v: number) {
      rec.initial = v;
      rec.value = v;
      return rec as unknown as AudioParam;
    },
    linearRampToValueAtTime(v: number, t: number) {
      rec.ramps.push({ kind: 'lin', value: v, time: t });
      return rec as unknown as AudioParam;
    },
    exponentialRampToValueAtTime(v: number, t: number) {
      rec.ramps.push({ kind: 'exp', value: v, time: t });
      return rec as unknown as AudioParam;
    },
  };
  return rec as unknown as AudioParam & ParamRecord;
}

function createMockAudioContext(initialState: AudioContextState = 'running'): {
  ctx: AudioContext;
  rec: MockAudioRecorder;
} {
  const rec: MockAudioRecorder = {
    resumeCalls: 0,
    oscillators: [],
    gains: [],
    sources: [],
  };

  const ctx = {
    currentTime: 1.5,
    state: initialState,
    sampleRate: 44100,
    destination: {} as AudioDestinationNode,
    resume() {
      rec.resumeCalls += 1;
      (ctx as { state: AudioContextState }).state = 'running';
      return Promise.resolve();
    },
    createGain() {
      const g = makeParamSpy();
      rec.gains.push(g);
      return {
        gain: g,
        connect() {
          return this;
        },
      } as unknown as GainNode;
    },
    createOscillator() {
      const freq = makeParamSpy();
      const entry: MockAudioRecorder['oscillators'][number] = {
        type: 'sine',
        frequency: freq,
        startTime: null,
        stopTime: null,
      };
      rec.oscillators.push(entry);
      return {
        get type() {
          return entry.type;
        },
        set type(t: OscillatorType) {
          entry.type = t;
        },
        frequency: freq,
        connect() {
          return this;
        },
        start(when = 0) {
          entry.startTime = when;
        },
        stop(when = 0) {
          entry.stopTime = when;
        },
      } as unknown as OscillatorNode;
    },
    createBiquadFilter() {
      return {
        type: 'bandpass' as BiquadFilterType,
        frequency: makeParamSpy(),
        Q: makeParamSpy(),
        connect() {
          return this;
        },
      } as unknown as BiquadFilterNode;
    },
    createBuffer(_channels: number, length: number) {
      const ch = new Float32Array(length);
      return {
        getChannelData() {
          return ch;
        },
      } as unknown as AudioBuffer;
    },
    createBufferSource() {
      const entry: MockAudioRecorder['sources'][number] = {
        startTime: null,
        stopTime: null,
        hasBuffer: false,
      };
      rec.sources.push(entry);
      const node = {
        _buf: null as AudioBuffer | null,
        get buffer() {
          return node._buf;
        },
        set buffer(b: AudioBuffer | null) {
          node._buf = b;
          entry.hasBuffer = Boolean(b);
        },
        connect() {
          return this;
        },
        start(when = 0) {
          entry.startTime = when;
        },
        stop(when = 0) {
          entry.stopTime = when;
        },
      };
      return node as unknown as AudioBufferSourceNode;
    },
  } as unknown as AudioContext;

  return { ctx, rec };
}

describe('soundEngine', () => {
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

  beforeEach(() => {
    resetSoundEngineForTests();
  });

  afterEach(() => {
    resetSoundEngineForTests();
    if (originalStorage) {
      Object.defineProperty(globalThis, 'localStorage', originalStorage);
    } else {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    }
  });

  test('is safe in SSR / environments without Web Audio', () => {
    expect(() => playSound('chop')).not.toThrow();
    expect(() => playSound('win', { delayMs: 50 })).not.toThrow();
    expect(isSoundMuted()).toBe(false);
  });

  test('persists mute state to localStorage, notifies subscribers, and blocks playback when muted', () => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      } as unknown as Storage,
    });

    const events: boolean[] = [];
    const unsub = subscribeSoundMuted((m) => events.push(m));

    expect(isSoundMuted()).toBe(false);
    expect(toggleSoundMuted()).toBe(true);
    expect(store.get('winning-ways-sound')).toBe('off');
    expect(events).toEqual([true]);

    const { ctx, rec } = createMockAudioContext('suspended');
    setAudioContextFactory(() => ctx);

    playSound('chop');
    expect(rec.oscillators.length).toBe(0);
    expect(rec.sources.length).toBe(0);

    setSoundMuted(false);
    expect(store.get('winning-ways-sound')).toBe('on');
    expect(events).toEqual([true, false]);

    playSound('chop');
    expect(rec.resumeCalls).toBe(1);
    expect(rec.oscillators.length).toBeGreaterThan(0);
    expect(rec.sources.length).toBeGreaterThan(0);

    unsub();
  });

  test('synthesizes all 33 SoundEffects with valid finite nodes and envelopes', () => {
    const { ctx, rec } = createMockAudioContext();
    setAudioContextFactory(() => ctx);

    expect(ALL_SOUND_EFFECTS.length).toBe(33);

    for (const effect of ALL_SOUND_EFFECTS) {
      const oscBefore = rec.oscillators.length;
      const srcBefore = rec.sources.length;
      const gainBefore = rec.gains.length;

      playSound(effect, { count: 3, delayMs: 25 });

      const addedOsc = rec.oscillators.slice(oscBefore);
      const addedSrc = rec.sources.slice(srcBefore);
      const addedGains = rec.gains.slice(gainBefore);

      expect(addedOsc.length + addedSrc.length).toBeGreaterThan(0);
      expect(addedGains.length).toBeGreaterThan(0);

      for (const osc of addedOsc) {
        expect(osc.startTime).not.toBeNull();
        expect(osc.stopTime).not.toBeNull();
        expect(osc.stopTime!).toBeGreaterThan(osc.startTime!);
        expect(osc.frequency.initial!).toBeGreaterThan(0);
      }
      for (const src of addedSrc) {
        expect(src.hasBuffer).toBe(true);
        expect(src.startTime).not.toBeNull();
        expect(src.stopTime!).toBeGreaterThan(src.startTime!);
      }
      for (const gain of addedGains) {
        expect(gain.initial!).toBeGreaterThan(0);
        for (const r of gain.ramps) {
          expect(r.value).toBeGreaterThan(0);
        }
      }
    }
  });

  test('scales pitch and gain subtly for AI moves', () => {
    const { ctx, rec } = createMockAudioContext();
    setAudioContextFactory(() => ctx);

    playSound('stone', { actor: 'user', delayMs: 5 });
    const userOscFreq = rec.oscillators[0].frequency.initial!;
    const userPeakGain = rec.gains[0].ramps[0].value;

    const oscBeforeAi = rec.oscillators.length;
    const gainBeforeAi = rec.gains.length;
    playSound('stone', { actor: 'ai', delayMs: 5 });
    const aiOscFreq = rec.oscillators[oscBeforeAi].frequency.initial!;
    const aiPeakGain = rec.gains[gainBeforeAi].ramps[0].value;

    expect(aiOscFreq).toBeLessThan(userOscFreq);
    expect(aiPeakGain).toBeLessThan(userPeakGain);
  });

  test('rate-limits rapid life-tick playback', () => {
    const { ctx, rec } = createMockAudioContext();
    setAudioContextFactory(() => ctx);

    playSound('life-tick');
    playSound('life-tick');
    playSound('life-tick');

    expect(rec.oscillators.length).toBe(1);
  });

  test('classifyOutcome categorizes wins, losses, and draws across engine banners', () => {
    expect(classifyOutcome('Infinite Loop Detected — Game is a Draw!', true)).toBe('draw');
    expect(classifyOutcome('Tie game (4 – 4)!', true)).toBe('draw');
    expect(classifyOutcome('Draw (pairing strategy succeeded)!', false)).toBe('draw');

    expect(classifyOutcome('No jumps remaining (5 pegs left).', false)).toBe('lose');

    expect(classifyOutcome('Right (Red) wins (no legal chops left)!', true)).toBe('lose');
    expect(classifyOutcome('Player 2 wins!', true)).toBe('lose');
    expect(classifyOutcome('Player 2 wins Nimstring (Player 1 took the last box and has no follow-up move)!', true)).toBe('lose');
    expect(classifyOutcome('Player 2 wins! (Player 1 was forced to mint 1)', true)).toBe('lose');
    expect(classifyOutcome('Right wins! (Left created an illegal square ☽!)', true)).toBe('lose');
    expect(classifyOutcome('Quadraphage (Square-Eater) trapped the piece — Right wins!', true)).toBe('lose');
    expect(classifyOutcome('Hare slipped past the Hounds — Hare wins!', true)).toBe('lose');
    expect(classifyOutcome('Hare escaped past the Hounds!', true)).toBe('lose');

    expect(classifyOutcome('Left (Blue) wins (no legal chops left)!', true)).toBe('win');
    expect(classifyOutcome('Player 1 wins 6 – 3!', true)).toBe('win');
    expect(classifyOutcome('Fox reached the back rank — Fox wins!', true)).toBe('win');
    expect(classifyOutcome('Hounds win (Hare trapped)!', true)).toBe('win');
    expect(classifyOutcome('Solved in 18 slides!', false)).toBe('win');

    expect(classifyOutcome('Right (Red) wins (no legal chops left)!', false)).toBe('win');
    expect(classifyOutcome('Player 2 wins!', false)).toBe('win');
  });
});

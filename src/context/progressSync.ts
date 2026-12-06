export interface GameProgress {
  played: boolean;
  won: boolean;
  learnDone: boolean;
  analyzeDone: boolean;
}

export interface ProgressSnapshot {
  games: Record<string, GameProgress>;
}

export interface DecodeSuccess {
  ok: true;
  progress: ProgressSnapshot;
  exportedAt?: Date;
}
export interface DecodeFailure {
  ok: false;
  error: string;
}
export type DecodeResult = DecodeSuccess | DecodeFailure;

const SYNC_VERSION = 1;
const FLAG_PLAYED = 1;
const FLAG_WON = 2;
const FLAG_LEARN = 4;
const FLAG_ANALYZE = 8;
const GAME_ID = /^[a-z0-9-]+$/;

export const emptyGameProgress: GameProgress = {
  played: false,
  won: false,
  learnDone: false,
  analyzeDone: false,
};

export function packGameProgress(p: GameProgress): number {
  return (
    (p.played ? FLAG_PLAYED : 0) |
    (p.won ? FLAG_WON : 0) |
    (p.learnDone ? FLAG_LEARN : 0) |
    (p.analyzeDone ? FLAG_ANALYZE : 0)
  );
}

export function unpackGameProgress(bits: number): GameProgress {
  return {
    played: (bits & FLAG_PLAYED) !== 0,
    won: (bits & FLAG_WON) !== 0,
    learnDone: (bits & FLAG_LEARN) !== 0,
    analyzeDone: (bits & FLAG_ANALYZE) !== 0,
  };
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(code: string): string {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * Encodes progress as a compact, copy-pasteable sync code. Only non-default
 * games are included and each game is a 4-bit flag mask, so the code stays
 * short enough to move between devices by clipboard or message.
 */
export function encodeProgress(progress: ProgressSnapshot): string {
  const games: Record<string, number> = {};
  for (const [id, p] of Object.entries(progress.games)) {
    const bits = packGameProgress(p);
    if (bits !== 0) games[id] = bits;
  }
  return toBase64Url(JSON.stringify({ v: SYNC_VERSION, at: Date.now(), g: games }));
}

export function decodeProgress(code: string): DecodeResult {
  const trimmed = code.trim();
  if (!trimmed) return { ok: false, error: 'Paste a progress code first.' };
  try {
    const parsed = JSON.parse(fromBase64Url(trimmed)) as {
      v?: unknown;
      at?: unknown;
      g?: unknown;
    };
    if (!parsed || typeof parsed !== 'object' || parsed.v !== SYNC_VERSION) {
      return {
        ok: false,
        error: 'This is not a Winning Ways progress code, or it uses an unsupported version.',
      };
    }
    if (!parsed.g || typeof parsed.g !== 'object') {
      return { ok: false, error: 'The progress code is missing its game data.' };
    }
    const games: Record<string, GameProgress> = {};
    for (const [id, bits] of Object.entries(parsed.g as Record<string, unknown>)) {
      if (!GAME_ID.test(id)) continue;
      if (typeof bits !== 'number' || !Number.isInteger(bits) || bits < 0 || bits > 15) continue;
      games[id] = unpackGameProgress(bits);
    }
    return {
      ok: true,
      progress: { games },
      exportedAt: typeof parsed.at === 'number' ? new Date(parsed.at) : undefined,
    };
  } catch {
    return {
      ok: false,
      error: 'Could not read that code. Check that you copied all of it and try again.',
    };
  }
}

/** Union of two progress snapshots: a flag is kept if either device has it. */
export function mergeProgress(a: ProgressSnapshot, b: ProgressSnapshot): ProgressSnapshot {
  const games: Record<string, GameProgress> = { ...a.games };
  for (const [id, incoming] of Object.entries(b.games)) {
    const cur = games[id] ?? emptyGameProgress;
    games[id] = {
      played: cur.played || incoming.played,
      won: cur.won || incoming.won,
      learnDone: cur.learnDone || incoming.learnDone,
      analyzeDone: cur.analyzeDone || incoming.analyzeDone,
    };
  }
  return { games };
}

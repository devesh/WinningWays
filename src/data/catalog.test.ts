import { describe, expect, test } from 'bun:test';
import { CATALOG, GAME_BY_ID } from './catalog';
import { CHAPTERS, VOLUMES } from './volumes';
import { getTutorialsForGame } from './tutorials';

describe('Winning Ways Catalog & Tutorial Completeness', () => {
  test('covers all 4 volumes and all 25 chapters', () => {
    expect(VOLUMES.map((v) => v.id)).toEqual([1, 2, 3, 4]);
    expect(CHAPTERS.map((c) => c.number)).toEqual(
      Array.from({ length: 25 }, (_, i) => i + 1)
    );
    for (let ch = 1; ch <= 25; ch++) {
      const gamesInChapter = CATALOG.filter((g) => g.chapter === ch);
      expect(gamesInChapter.length).toBeGreaterThanOrEqual(1);
    }
  });

  test('every game has unique ID and complete How to Play & How to Analyze tutorials', () => {
    const ids = new Set<string>();
    for (const game of CATALOG) {
      expect(ids.has(game.id)).toBe(false);
      ids.add(game.id);

      const tuts = getTutorialsForGame(game.id);
      expect(tuts.howToPlay.length).toBeGreaterThanOrEqual(4);
      expect(tuts.howToAnalyze.length).toBeGreaterThanOrEqual(4);

      const hasQuizOrInteractive = tuts.howToAnalyze.some(
        (s) => Boolean(s.quiz) || Boolean(s.taskPrompt)
      );
      expect(hasQuizOrInteractive).toBe(true);

      for (const rel of tuts.relatedGameIds) {
        expect(GAME_BY_ID[rel]).toBeDefined();
      }
    }
  });
});

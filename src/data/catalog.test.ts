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

  test('every game has unique ID and complete How to Play & Socratic How to Analyze tutorials', () => {
    const ids = new Set<string>();
    const mainCorrectCounts: Record<number, number> = { 0: 0, 1: 0, 2: 0 };
    let totalMainMulti = 0;
    const roughPattern = /\b(AHAHA|WAIT|GOOD CATCH|OMG|Oops|orWait)\b|^Wait[:—\s]/;

    for (const game of CATALOG) {
      expect(ids.has(game.id)).toBe(false);
      ids.add(game.id);

      const tuts = getTutorialsForGame(game.id);
      expect(tuts.howToPlay.length).toBeGreaterThanOrEqual(4);
      expect(tuts.howToAnalyze.length).toBeGreaterThanOrEqual(4);

      const hasInteractiveTask = tuts.howToAnalyze.some((s) => Boolean(s.taskPrompt));
      expect(hasInteractiveTask).toBe(true);

      for (const step of tuts.howToAnalyze) {
        expect(step.socratic).toBeDefined();
        const soc = step.socratic!;
        expect(soc.question.trim().length).toBeGreaterThan(0);
        expect(soc.correctExplanation.trim().length).toBeGreaterThan(0);
        expect(soc.directExplanation.trim().length).toBeGreaterThan(0);
        expect((soc.discoveredTakeaway ?? '').trim().length).toBeGreaterThan(0);

        expect(soc.followUp.prompt.trim().length).toBeGreaterThan(0);
        expect(soc.followUp.options.length).toBeGreaterThanOrEqual(2);
        expect(soc.followUp.correctIndex).toBeGreaterThanOrEqual(0);
        expect(soc.followUp.correctIndex).toBeLessThan(soc.followUp.options.length);
        expect(soc.followUp.correctFeedback.trim().length).toBeGreaterThan(0);

        const textFields = [
          step.title,
          step.body,
          soc.question,
          ...(soc.options ?? []),
          soc.correctExplanation,
          soc.directExplanation,
          soc.discoveredTakeaway ?? '',
          soc.followUp.prompt,
          ...soc.followUp.options,
          soc.followUp.correctFeedback,
        ];
        for (const txt of textFields) {
          expect(roughPattern.test(txt)).toBe(false);
        }

        if (soc.options) {
          expect(soc.options.length).toBeGreaterThanOrEqual(2);
          expect(soc.correctIndex).toBeDefined();
          expect(soc.correctIndex!).toBeGreaterThanOrEqual(0);
          expect(soc.correctIndex!).toBeLessThan(soc.options.length);
          totalMainMulti++;
          mainCorrectCounts[soc.correctIndex!] = (mainCorrectCounts[soc.correctIndex!] ?? 0) + 1;
        } else {
          expect(Boolean(step.taskPrompt || soc.numeric || soc.text)).toBe(true);
        }
      }

      for (const rel of tuts.relatedGameIds) {
        expect(GAME_BY_ID[rel]).toBeDefined();
      }
    }

    expect(mainCorrectCounts[0]).toBeGreaterThan(0);
    expect(mainCorrectCounts[1]).toBeGreaterThan(0);
    expect(mainCorrectCounts[2]).toBeGreaterThan(0);
    for (const idx of [0, 1, 2]) {
      expect(mainCorrectCounts[idx]).toBeLessThanOrEqual(totalMainMulti * 0.5);
    }
  });
});

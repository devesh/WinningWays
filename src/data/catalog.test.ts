import { describe, expect, test } from 'bun:test';
import { CATALOG, GAME_BY_ID } from './catalog';
import { CHAPTERS, VOLUMES } from './volumes';
import { getTutorialsForGame } from './tutorials';
import { NOTATION_ORIGINS, tutorialStepText } from './notationOrigins';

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

  test('pedagogy invariants: clean numeric steps, <= 1 notation intro/step, rich consolidation/branching, balanced option lengths', () => {
    const seenNotations = new Set<string>();
    let unusedNumericOptions = 0;
    let postCheckCount = 0;
    let followUpsByOptionCount = 0;
    let mainMcqTotal = 0;
    let mainStrictlyLongest = 0;
    let fuMcqTotal = 0;
    let fuStrictlyLongest = 0;

    for (const game of CATALOG) {
      for (const step of getTutorialsForGame(game.id).howToAnalyze) {
        const soc = step.socratic!;
        if ((soc.numeric || soc.text) && soc.options) unusedNumericOptions++;
        if (soc.postCheck) postCheckCount++;
        if (soc.followUpsByOption) followUpsByOptionCount++;

        const txt = tutorialStepText(step);
        const newlyIntroduced: string[] = [];
        for (const origin of NOTATION_ORIGINS) {
          if (!seenNotations.has(origin.id) && origin.usage.test(txt)) {
            seenNotations.add(origin.id);
            newlyIntroduced.push(origin.id);
          }
        }
        expect(`${game.id}:${step.id} newly introduced [${newlyIntroduced.join(', ')}]`).toBe(
          `${game.id}:${step.id} newly introduced [${newlyIntroduced.slice(0, 1).join(', ')}]`
        );

        if (soc.options && typeof soc.correctIndex === 'number' && !soc.numeric && !soc.text) {
          mainMcqTotal++;
          const correctLen = soc.options[soc.correctIndex].length;
          if (soc.options.every((opt, idx) => idx === soc.correctIndex || opt.length < correctLen)) {
            mainStrictlyLongest++;
          }
        }

        const trackFollowUp = (fu: { options: string[]; correctIndex: number }) => {
          fuMcqTotal++;
          const correctLen = fu.options[fu.correctIndex].length;
          if (fu.options.every((opt, idx) => idx === fu.correctIndex || opt.length < correctLen)) {
            fuStrictlyLongest++;
          }
        };
        trackFollowUp(soc.followUp);
        if (soc.followUpsByOption) {
          for (const fu of Object.values(soc.followUpsByOption)) trackFollowUp(fu);
        }
      }
    }

    expect(unusedNumericOptions).toBe(0);
    expect(postCheckCount).toBeGreaterThanOrEqual(15);
    expect(followUpsByOptionCount).toBeGreaterThanOrEqual(8);
    expect(mainStrictlyLongest / mainMcqTotal).toBeLessThanOrEqual(0.55);
    expect(fuStrictlyLongest / fuMcqTotal).toBeLessThanOrEqual(0.55);
  });
});

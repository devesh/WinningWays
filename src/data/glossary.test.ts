import { describe, expect, test } from 'bun:test';
import { CATALOG, GAME_BY_ID } from './catalog';
import { ALL_TUTORIALS } from './tutorials';
import { GLOSSARY, glossaryTermsForStep } from './glossary';
import { tutorialStepText } from './notationOrigins';

const analysisSteps = (gameId: string) => ALL_TUTORIALS[gameId].howToAnalyze;

describe('glossary explains advanced terminology at first use', () => {
  test('ids are unique, origins are real games, and definitions are substantive', () => {
    const ids = GLOSSARY.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entry of GLOSSARY) {
      expect(GAME_BY_ID[entry.gameId]).toBeDefined();
      expect(entry.term.trim().length).toBeGreaterThan(0);
      expect(entry.definition.trim().length).toBeGreaterThan(25);
      expect(entry.definition).not.toContain('TODO');
    }
  });

  test('each term is first used in its declared origin game', () => {
    for (const entry of GLOSSARY) {
      let first: string | undefined;
      outer: for (const game of CATALOG) {
        for (const step of analysisSteps(game.id)) {
          if (entry.pattern.test(tutorialStepText(step))) {
            first = game.id;
            break outer;
          }
        }
      }
      expect(`${entry.id}: ${first}`).toBe(`${entry.id}: ${entry.gameId}`);
    }
  });

  test('each term is shown at its first step in the origin game', () => {
    for (const entry of GLOSSARY) {
      const steps = analysisSteps(entry.gameId);
      const idx = steps.findIndex((s) => entry.pattern.test(tutorialStepText(s)));
      expect(idx).toBeGreaterThanOrEqual(0);
      const shown = glossaryTermsForStep(steps[idx], steps).map((g) => g.id);
      expect(shown).toContain(entry.id);
    }
  });

  test('a later game shows the term with a link back at its first use', () => {
    for (const entry of GLOSSARY) {
      const originIdx = CATALOG.findIndex((g) => g.id === entry.gameId);
      const later = CATALOG.slice(originIdx + 1).find((g) =>
        analysisSteps(g.id).some((s) => entry.pattern.test(tutorialStepText(s)))
      );
      if (!later) continue;
      const steps = analysisSteps(later.id);
      const idx = steps.findIndex((s) => entry.pattern.test(tutorialStepText(s)));
      const shown = glossaryTermsForStep(steps[idx], steps).map((g) => g.id);
      expect(`${entry.id} in ${later.id}: ${shown.includes(entry.id)}`).toBe(
        `${entry.id} in ${later.id}: true`
      );
      // TutorialPanel only draws the link when the origin differs from the current game.
      expect(entry.gameId).not.toBe(later.id);
    }
  });

  test('covers the terminology cited by the Conway’s Soldiers issue', () => {
    const manhattan = GLOSSARY.find((g) => g.id === 'manhattan-distance');
    expect(manhattan).toBeDefined();
    expect(manhattan!.gameId).toBe('conways-soldiers');
    expect(manhattan!.definition.toLowerCase()).toContain('horizontal');
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(50);
  });
});

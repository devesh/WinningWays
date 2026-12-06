import { describe, expect, test } from 'bun:test';
import { CATALOG, GAME_BY_ID } from './catalog';
import { ALL_TUTORIALS } from './tutorials';
import {
  NOTATION_ORIGINS,
  findNotationOrigins,
  tutorialStepText,
} from './notationOrigins';
import { THEOREM_ORIGINS } from './theoremOrigins';

const gameSteps = (gameId: string) => [
  ...ALL_TUTORIALS[gameId].howToPlay,
  ...ALL_TUTORIALS[gameId].howToAnalyze,
];

const analysisText = (gameId: string) =>
  ALL_TUTORIALS[gameId].howToAnalyze.map(tutorialStepText).join('\n');

/** First game (in book order) whose tutorials use a notation. */
function firstGameUsing(pattern: RegExp): string | undefined {
  for (const game of CATALOG) {
    if (gameSteps(game.id).some((step) => pattern.test(tutorialStepText(step)))) {
      return game.id;
    }
  }
  return undefined;
}

describe('notation is introduced once, explained, and linked thereafter', () => {
  test('registry ids are unique and point at real games', () => {
    const ids = NOTATION_ORIGINS.map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const origin of NOTATION_ORIGINS) {
      expect(GAME_BY_ID[origin.gameId]).toBeDefined();
      expect(ALL_TUTORIALS[origin.gameId]).toBeDefined();
    }
  });

  test('the origin analysis actually uses and explains the notation', () => {
    for (const origin of NOTATION_ORIGINS) {
      const text = analysisText(origin.gameId);
      expect(`${origin.id} uses: ${origin.usage.test(text)}`).toBe(`${origin.id} uses: true`);
      expect(`${origin.id} explains: ${origin.explained.test(text)}`).toBe(
        `${origin.id} explains: true`
      );
    }
  });

  test('the first appearance in book order is the origin game', () => {
    for (const origin of NOTATION_ORIGINS) {
      expect(`${origin.id}: ${firstGameUsing(origin.usage)}`).toBe(
        `${origin.id}: ${origin.gameId}`
      );
    }
  });

  test('a later game links back only on its first use', () => {
    for (const origin of NOTATION_ORIGINS) {
      const originIdx = CATALOG.findIndex((g) => g.id === origin.gameId);
      const later = CATALOG.slice(originIdx + 1).find((g) =>
        gameSteps(g.id).some((step) => origin.usage.test(tutorialStepText(step)))
      );
      if (!later) continue;
      const steps = gameSteps(later.id);
      const uses = steps.filter((step) => origin.usage.test(tutorialStepText(step)));
      const firstLinks = findNotationOrigins(uses[0], later.id, steps, 99).map((o) => o.id);
      expect(`${origin.id} linked in ${later.id}: ${firstLinks.includes(origin.id)}`).toBe(
        `${origin.id} linked in ${later.id}: true`
      );
      if (uses[1]) {
        const secondLinks = findNotationOrigins(uses[1], later.id, steps, 99).map((o) => o.id);
        expect(secondLinks).not.toContain(origin.id);
      }
    }
  });
});

describe('theorem origins point at the analysis that introduces them', () => {
  test('every origin is a real game that names the theorem', () => {
    for (const origin of THEOREM_ORIGINS) {
      expect(GAME_BY_ID[origin.gameId]).toBeDefined();
      const text = analysisText(origin.gameId);
      expect(`${origin.theorem} in ${origin.gameId}: ${origin.pattern.test(text)}`).toBe(
        `${origin.theorem} in ${origin.gameId}: true`
      );
    }
  });
});

describe('numeric entries and post-checks', () => {
  const allSteps = () => CATALOG.flatMap((g) => ALL_TUTORIALS[g.id].howToAnalyze);

  test('every numeric answer and post-check is well-formed', () => {
    for (const step of allSteps()) {
      const soc = step.socratic;
      if (soc?.numeric) expect(Number.isFinite(soc.numeric.answer)).toBe(true);
      if (soc?.postCheck) {
        const check = soc.postCheck;
        const wellFormed = check.numeric
          ? Number.isFinite(check.numeric.answer)
          : Boolean(check.options?.length) && check.correctIndex !== undefined;
        expect(`${step.id}: ${wellFormed}`).toBe(`${step.id}: true`);
      }
    }
  });

  test('the atlas keeps a meaningful number of numeric entries', () => {
    const numericSteps = allSteps().filter((s) => s.socratic?.numeric);
    expect(numericSteps.length).toBeGreaterThanOrEqual(8);
    const postChecks = allSteps().filter((s) => s.socratic?.postCheck);
    expect(postChecks.length).toBeGreaterThanOrEqual(3);
  });

  test('typed answers are well-formed', () => {
    const textSteps = allSteps().filter((s) => s.socratic?.text);
    expect(textSteps.length).toBeGreaterThanOrEqual(1);
    for (const step of textSteps) {
      const accepted = step.socratic!.text!.accepted;
      expect(accepted.length).toBeGreaterThan(0);
      for (const answer of accepted) expect(answer.trim().length).toBeGreaterThan(0);
    }
  });
});

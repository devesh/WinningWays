import { describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { CATALOG, GAME_BY_ID } from './catalog';
import { ALL_TUTORIALS } from './tutorials';
import {
  NOTATION_ORIGINS,
  findNotationOrigins,
  tutorialStepText,
} from './notationOrigins';
import { THEOREM_ORIGINS } from './theoremOrigins';
import { TutorialPanel } from '../components/TutorialPanel';
import { formatGame, outcomeClass } from '../math/cgt';
import {
  HackEdge,
  HackNode,
  evaluateGreenHackenbush,
  evaluateHackenbushGraph,
} from '../math/specialized';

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

  test('visibleText suppresses hidden-explanation chips and TutorialPanel SSR renders clean markup', () => {
    const steps = ALL_TUTORIALS['seating-couples'].howToAnalyze;
    const step = steps.find((s) => s.id === 'sc-s3')!;
    expect(step).toBeDefined();

    // `sc-s3` uses `{G^L | G^R}` (from cutcake) in its visible body
    const hiddenOnlyStep = {
      ...step,
      title: 'Clean title',
      body: 'No special symbol yet.',
      socratic: {
        ...step.socratic!,
        question: 'Pick one:',
        options: ['A', 'B'],
        directExplanation: 'Recall `G^L` notation.',
      },
    };
    const hiddenChips = findNotationOrigins(
      hiddenOnlyStep,
      'seating-couples',
      [hiddenOnlyStep],
      5,
      'Clean title\nNo special symbol yet.\nPick one:\nA\nB'
    ).map((o) => o.id);
    expect(hiddenChips).not.toContain('left-right-options');

    const revealedChips = findNotationOrigins(
      hiddenOnlyStep,
      'seating-couples',
      [hiddenOnlyStep],
      5,
      tutorialStepText(hiddenOnlyStep)
    ).map((o) => o.id);
    expect(revealedChips).toContain('left-right-options');

    const html = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(TutorialPanel, {
          mode: 'analyze',
          gameId: 'seating-couples',
          allGameSteps: steps,
          steps,
          currentStepIdx: steps.indexOf(step),
          onStepChange: () => {},
          lastMoveEvent: null,
          onDemonstrateMove: () => {},
          onCompleteTrack: () => {},
          relatedGameIds: [],
        })
      )
    );
    expect(html).not.toContain('$<MathText');
    expect(html).toContain('Notation');
    expect(html).toContain('<sup>L</sup>');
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

  test('Discovering Half a Move presets evaluate to (B-R)+R = -1/2 and 2(B-R)+R = 0', () => {
    const hbHalf = ALL_TUTORIALS['hackenbush-br'].howToAnalyze.find((s) => s.id === 'hb-s2');
    expect(hbHalf).toBeDefined();
    const followUpPreset = hbHalf!.socratic!.followUpsByOption?.[0]?.preset as
      | { nodes: HackNode[]; edges: HackEdge[] }
      | undefined;
    const explainedPreset = hbHalf!.socratic!.explainedPreset as
      | { nodes: HackNode[]; edges: HackEdge[] }
      | undefined;
    expect(followUpPreset).toBeDefined();
    expect(explainedPreset).toBeDefined();

    const plusRedVal = evaluateHackenbushGraph(followUpPreset!.nodes, followUpPreset!.edges);
    expect(plusRedVal).not.toBeNull();
    expect(formatGame(plusRedVal!)).toBe('-1/2');
    expect(outcomeClass(plusRedVal!)).toBe('R');

    const balancedVal = evaluateHackenbushGraph(explainedPreset!.nodes, explainedPreset!.edges);
    expect(balancedVal).not.toBeNull();
    expect(formatGame(balancedVal!)).toBe('0');
    expect(outcomeClass(balancedVal!)).toBe('P');
  });

  test('Hackenbush fraction/fork and Green lollipop presets match exact mathematical values', () => {
    const hbSteps = ALL_TUTORIALS['hackenbush-br'].howToAnalyze;
    const evalPreset = (stepId: string, useExplained = false) => {
      const st = hbSteps.find((s) => s.id === stepId);
      expect(st).toBeDefined();
      const raw = (useExplained ? st!.socratic!.explainedPreset : st!.preset) as
        | { nodes: HackNode[]; edges: HackEdge[] }
        | undefined;
      expect(raw).toBeDefined();
      const g = evaluateHackenbushGraph(raw!.nodes, raw!.edges);
      expect(g).not.toBeNull();
      return formatGame(g!);
    };

    expect(evalPreset('hb-s3')).toBe('1/4');
    expect(evalPreset('hb-brb')).toBe('3/4');
    expect(evalPreset('hb-brb', true)).toBe('0');
    expect(evalPreset('hb-parallel-red')).toBe('1/4');
    expect(evalPreset('hb-parallel-red', true)).toBe('0');
    expect(evalPreset('hb-fork-br')).toBe('1');
    expect(evalPreset('hb-fork-br', true)).toBe('0');

    const ghLolly = ALL_TUTORIALS['green-hackenbush'].howToAnalyze.find((s) => s.id === 'gh-lollypop');
    expect(ghLolly).toBeDefined();
    const lollyPreset = ghLolly!.preset as { nodes: HackNode[]; edges: HackEdge[] } | undefined;
    expect(lollyPreset).toBeDefined();
    expect(evaluateGreenHackenbush(lollyPreset!.nodes, lollyPreset!.edges)).toBe(2);
  });
});

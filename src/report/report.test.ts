import { describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ISSUE_CATEGORIES, buildIssueUrl } from './reportIssue';
import { GAME_BY_ID } from '../data/catalog';
import { THEOREM_ORIGINS, findTheoremOrigins } from '../data/theoremOrigins';

describe('report a problem', () => {
  test('every category has a matching GitHub issue form', () => {
    for (const category of ISSUE_CATEGORIES) {
      const file = join(process.cwd(), '.github', 'ISSUE_TEMPLATE', category.template);
      expect(existsSync(file)).toBe(true);
    }
  });

  test('buildIssueUrl prefills template, title, page, context and environment', () => {
    const category = ISSUE_CATEGORIES[0];
    const pageUrl = 'https://winningways.devesh.uk/#/game/nim?tab=analyze';
    const url = buildIssueUrl({
      category,
      pageUrl,
      context: 'Game: Nim · Step 2',
      environment: 'Browser: test',
      summary: 'Hint rejects a correct answer',
    });
    expect(url.startsWith('https://github.com/devesh/WinningWays/issues/new?')).toBe(true);
    const params = new URL(url).searchParams;
    expect(params.get('template')).toBe(category.template);
    expect(params.get('title')).toBe('[Explanation] Hint rejects a correct answer');
    expect(params.get('page')).toBe(pageUrl);
    expect(params.get('context')).toBe('Game: Nim · Step 2');
    expect(params.get('environment')).toBe('Browser: test');
  });

  test('title falls back to context and is capped at 200 characters', () => {
    const category = ISSUE_CATEGORIES[0];
    const url = buildIssueUrl({
      category,
      pageUrl: 'https://example.test/#/',
      context: 'x'.repeat(400),
      environment: '',
    });
    const title = new URL(url).searchParams.get('title') ?? '';
    expect(title.startsWith('[Explanation] xxx')).toBe(true);
    expect(title.length).toBeLessThanOrEqual(200);
  });
});

describe('theorem origins', () => {
  test('every origin points at a real catalog game', () => {
    for (const origin of THEOREM_ORIGINS) {
      expect(GAME_BY_ID[origin.gameId]).toBeDefined();
    }
  });

  test('matches a distinctive theorem name on another game page', () => {
    const found = findTheoremOrigins(
      'By the Sprague–Grundy Theorem, every impartial game is a Nim heap.',
      'kayles'
    );
    expect(found.map((o) => o.gameId)).toContain('subtraction-games');
  });

  test('does not link a game to itself', () => {
    const found = findTheoremOrigins(
      'By the Sprague–Grundy Theorem, every impartial game is a Nim heap.',
      'subtraction-games'
    );
    expect(found).toHaveLength(0);
  });
});

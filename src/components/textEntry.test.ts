import { describe, expect, test } from 'bun:test';
import { matchesTextAnswer, normalizeTextAnswer } from './TextEntry';

describe('typed notation answers', () => {
  test('normalizes whitespace, backticks, and minus-sign variants', () => {
    expect(normalizeTextAnswer(' { 0 | } ')).toBe('{0|}');
    expect(normalizeTextAnswer('`{0|} `')).toBe('{0|}');
    expect(normalizeTextAnswer('{ | 0 }')).toBe('{|0}');
    expect(normalizeTextAnswer('−1')).toBe('-1');
  });

  test('accepts equivalent spellings of the same notation', () => {
    expect(matchesTextAnswer('{0 | }', ['{0 | }'])).toBe(true);
    expect(matchesTextAnswer('{0|}', ['{0 | }'])).toBe(true);
    expect(matchesTextAnswer(' { 0 | } ', ['{0|}'])).toBe(true);
  });

  test('rejects a different game description', () => {
    expect(matchesTextAnswer('{ | }', ['{0 | }'])).toBe(false);
    expect(matchesTextAnswer('0', ['{0 | }'])).toBe(false);
    expect(matchesTextAnswer('', ['{0 | }'])).toBe(false);
  });
});

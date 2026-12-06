import { describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MathText, tokenizeMathText } from './MathText';

describe('MathText superscript tokenizer', () => {
  test('leaves plain text alone', () => {
    expect(tokenizeMathText('no exponents here')).toEqual([
      { type: 'text', value: 'no exponents here' },
    ]);
  });

  test('handles single-character superscripts', () => {
    expect(tokenizeMathText('G^L + G^R')).toEqual([
      { type: 'text', value: 'G' },
      { type: 'sup', value: 'L' },
      { type: 'text', value: ' + G' },
      { type: 'sup', value: 'R' },
    ]);
  });

  test('handles braced groups and nested carets', () => {
    expect(tokenizeMathText('2^{v₂(n)}')).toEqual([
      { type: 'text', value: '2' },
      { type: 'sup', value: 'v₂(n)' },
    ]);
    expect(tokenizeMathText('g^{g₀ g₁ …}')).toEqual([
      { type: 'text', value: 'g' },
      { type: 'sup', value: 'g₀ g₁ …' },
    ]);
  });

  test('handles chained superscripts', () => {
    expect(tokenizeMathText('(A^R)^L')).toEqual([
      { type: 'text', value: '(A' },
      { type: 'sup', value: 'R' },
      { type: 'text', value: ')' },
      { type: 'sup', value: 'L' },
    ]);
  });

  test('keeps a dangling caret literal', () => {
    expect(tokenizeMathText('x^')).toEqual([
      { type: 'text', value: 'x' },
      { type: 'text', value: '^' },
    ]);
    expect(tokenizeMathText('x^{unclosed')).toEqual([
      { type: 'text', value: 'x' },
      { type: 'text', value: '^{unclosed' },
    ]);
  });

  test('renders real superscript markup', () => {
    const html = renderToStaticMarkup(createElement(MathText, { text: 'G^L + G^{R}' }));
    expect(html).toBe('G<sup>L</sup> + G<sup>R</sup>');
  });
});

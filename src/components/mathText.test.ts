import { describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MathText, tokenizeMathText } from './MathText';
import { parseNumeric } from './NumericEntry';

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

  test('renders real superscript, subscript, bold, and code markup', () => {
    const html = renderToStaticMarkup(createElement(MathText, { text: 'G^L + G^{R}' }));
    expect(html).toBe('G<sup>L</sup> + G<sup>R</sup>');

    const richHtml = renderToStaticMarkup(
      createElement(MathText, { text: '**Rule:** `g_{.77}(n)` with a_n and v_2^{k}' })
    );
    expect(richHtml).toContain('<strong>Rule:</strong>');
    expect(richHtml).toContain('<code');
    expect(richHtml).toContain('g<sub>.77</sub>(n)</code>');
    expect(richHtml).toContain('a<sub>n</sub>');
    expect(richHtml).toContain('v<sub>2</sub><sup>k</sup>');

    expect(tokenizeMathText('**bold** and `a^b` and a_{n+1}')).toEqual([
      { type: 'bold', value: 'bold' },
      { type: 'text', value: ' and ' },
      { type: 'code', value: 'a^b' },
      { type: 'text', value: ' and a' },
      { type: 'sub', value: 'n+1' },
    ]);
  });
});

describe('NumericEntry parseNumeric helper', () => {
  test('parses nimbers, fractions, unicode minus, and rejects invalid inputs', () => {
    expect(parseNumeric('*7')).toBe(7);
    expect(parseNumeric('1/2')).toBe(0.5);
    expect(parseNumeric('-3/4')).toBe(-0.75);
    expect(parseNumeric('−1/2')).toBe(-0.5);
    expect(parseNumeric('+2')).toBe(2);
    expect(parseNumeric('abc')).toBeNull();
    expect(parseNumeric('1/0')).toBeNull();
  });
});

import React from 'react';

export type MathToken =
  | { type: 'text'; value: string }
  | { type: 'sup'; value: string }
  | { type: 'sub'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'code'; value: string };

function findMatchingBrace(s: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < s.length; i++) {
    if (s[i] === '{') depth++;
    else if (s[i] === '}') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Splits tutorial prose into plain text, superscripts (`G^L`, `2^{v_2(n)}`),
 * subscripts (`g_{.77}`, `a_n`, `+_x`), bold (`**...**`), and inline code
 * (`` `...` ``). Unclosed delimiters are kept as literal text.
 */
export function tokenizeMathText(text: string): MathToken[] {
  const tokens: MathToken[] = [];
  let buf = '';
  let i = 0;

  const flush = () => {
    if (buf) {
      tokens.push({ type: 'text', value: buf });
      buf = '';
    }
  };

  while (i < text.length) {
    const ch = text[i];

    // Inline code span: `...`
    if (ch === '`') {
      const end = text.indexOf('`', i + 1);
      if (end > i + 1 && !text.slice(i + 1, end).includes('\n')) {
        flush();
        tokens.push({ type: 'code', value: text.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    // Bold span: **...**
    if (ch === '*' && text[i + 1] === '*' && i + 2 < text.length && !/\s/.test(text[i + 2])) {
      const end = text.indexOf('**', i + 2);
      if (end > i + 2 && !text.slice(i + 2, end).includes('\n')) {
        flush();
        tokens.push({ type: 'bold', value: text.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }

    // Superscript: ^{...} or ^c
    if (ch === '^') {
      const next = text[i + 1];
      if (next === '{') {
        const close = findMatchingBrace(text, i + 1);
        if (close !== -1) {
          flush();
          tokens.push({ type: 'sup', value: text.slice(i + 2, close) });
          i = close + 1;
          continue;
        }
        flush();
        tokens.push({ type: 'text', value: text.slice(i) });
        break;
      }
      if (next !== undefined && !/\s/.test(next)) {
        flush();
        tokens.push({ type: 'sup', value: next });
        i += 2;
        continue;
      }
      flush();
      tokens.push({ type: 'text', value: '^' });
      i += 1;
      continue;
    }

    // Subscript: _{...} or _word when preceded by an identifier/sign character
    if (ch === '_' && i > 0 && /[A-Za-z0-9+\-−)]/.test(text[i - 1])) {
      const next = text[i + 1];
      if (next === '{') {
        const close = findMatchingBrace(text, i + 1);
        if (close !== -1) {
          flush();
          tokens.push({ type: 'sub', value: text.slice(i + 2, close) });
          i = close + 1;
          continue;
        }
      } else if (next !== undefined && /[A-Za-z0-9]/.test(next)) {
        let end = i + 1;
        while (end < text.length && /[A-Za-z0-9]/.test(text[end])) end++;
        flush();
        tokens.push({ type: 'sub', value: text.slice(i + 1, end) });
        i = end;
        continue;
      }
    }

    buf += ch;
    i += 1;
  }

  flush();
  return tokens;
}

/** Renders tutorial prose with real superscripts, subscripts, bold, and code spans. */
export function MathText({ text }: { text: string }): React.ReactNode {
  const tokens = tokenizeMathText(text);
  if (tokens.length === 1 && tokens[0].type === 'text') return <>{tokens[0].value}</>;
  return (
    <>
      {tokens.map((token, idx) => {
        if (token.type === 'sup') {
          return (
            <sup key={idx}>
              <MathText text={token.value} />
            </sup>
          );
        }
        if (token.type === 'sub') {
          return (
            <sub key={idx}>
              <MathText text={token.value} />
            </sub>
          );
        }
        if (token.type === 'bold') {
          return (
            <strong key={idx}>
              <MathText text={token.value} />
            </strong>
          );
        }
        if (token.type === 'code') {
          return (
            <code
              key={idx}
              className="px-1 py-0.5 rounded bg-[var(--surface-alt)] font-mono text-[0.92em]"
            >
              <MathText text={token.value} />
            </code>
          );
        }
        return <React.Fragment key={idx}>{token.value}</React.Fragment>;
      })}
    </>
  );
}

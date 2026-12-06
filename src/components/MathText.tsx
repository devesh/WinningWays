import React from 'react';

export type MathToken =
  | { type: 'text'; value: string }
  | { type: 'sup'; value: string };

/**
 * Splits tutorial prose into plain text and superscript tokens.
 * Supports single-token exponents (`G^L`, `2^k`) and braced groups
 * (`G^{LR}`, `2^{v₂(n)}`). A caret that is not followed by a token is kept
 * as literal text.
 */
export function tokenizeMathText(text: string): MathToken[] {
  const tokens: MathToken[] = [];
  let rest = text;

  while (rest) {
    const caret = rest.indexOf('^');
    if (caret === -1) {
      tokens.push({ type: 'text', value: rest });
      break;
    }
    if (caret > 0) tokens.push({ type: 'text', value: rest.slice(0, caret) });
    const after = rest.slice(caret + 1);

    if (after.startsWith('{')) {
      const close = after.indexOf('}');
      if (close === -1) {
        tokens.push({ type: 'text', value: rest.slice(caret) });
        break;
      }
      tokens.push({ type: 'sup', value: after.slice(1, close) });
      rest = after.slice(close + 1);
    } else if (after.length > 0 && !/\s/.test(after[0])) {
      tokens.push({ type: 'sup', value: after[0] });
      rest = after.slice(1);
    } else {
      tokens.push({ type: 'text', value: '^' });
      rest = after;
    }
  }

  return tokens;
}

/** Renders prose with caret exponents as real superscripts. */
export function MathText({ text }: { text: string }): React.ReactNode {
  const tokens = tokenizeMathText(text);
  if (tokens.length === 1 && tokens[0].type === 'text') return <>{tokens[0].value}</>;
  return (
    <>
      {tokens.map((token, idx) =>
        token.type === 'sup' ? (
          <sup key={idx}>
            <MathText text={token.value} />
          </sup>
        ) : (
          <React.Fragment key={idx}>{token.value}</React.Fragment>
        )
      )}
    </>
  );
}

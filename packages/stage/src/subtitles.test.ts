import { describe, expect, it } from 'vitest';
import { PUNCT, tokenizeSubtitle } from './subtitles.js';

describe('@limbo-kit/stage subtitles', () => {
  it('does not treat left curly quote or ASCII decimal point as phrase delimiters', () => {
    expect(PUNCT.test('“')).toBe(false);
    expect(PUNCT.test('.')).toBe(false);
    expect(PUNCT.test('，')).toBe(true);
    expect(PUNCT.test('。')).toBe(true);
    expect(PUNCT.test('”')).toBe(true);
    expect(PUNCT.test('—')).toBe(true);
  });

  it('groups phrases accurately across emphasis brackets, decimal numbers, and quotes', () => {
    const tokens = tokenizeSubtitle('效率提升[1.01]倍，“这不是强求”，而是祈祷。');
    // Check that "[1.01]" stays in the same phrase k0 as "效率提升"
    const firstPhrase = tokens
      .filter((t) => t.k0 === 0)
      .map((t) => t.ch)
      .join('');
    expect(firstPhrase).toBe('效率提升1.01倍，');

    // Highlighted characters have em=true and brackets are stripped
    const highlighted = tokens
      .filter((t) => t.em)
      .map((t) => t.ch)
      .join('');
    expect(highlighted).toBe('1.01');

    // Left quote does NOT start a new phrase prematurely before "不是强求”"
    const quoteTokens = tokens.filter((t) => t.k0 > 0 && t.k0 < 16);
    expect(quoteTokens.map((t) => t.ch).join('')).toBe('“这不是强求”，');
  });

  it('breaks phrase index on explicit newlines', () => {
    const tokens = tokenizeSubtitle('第一行\n第二行');
    const nl = tokens.find((t) => t.newline);
    expect(nl).toBeDefined();
    const after = tokens
      .filter((t) => !t.newline && t.k0 > 0)
      .map((t) => t.ch)
      .join('');
    expect(after).toBe('第二行');
  });
});

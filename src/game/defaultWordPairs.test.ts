import { DEFAULT_WORD_PAIRS } from './defaultWordPairs';
import { normalizeWord } from './normalizeWord';

describe('DEFAULT_WORD_PAIRS', () => {
  it('contains 125 curated pt-BR word pairs preserving default-01 through default-90', () => {
    expect(DEFAULT_WORD_PAIRS.length).toBe(125);
    const ids = new Set(DEFAULT_WORD_PAIRS.map((pair) => pair.id));
    for (let i = 1; i <= 90; i += 1) {
      expect(ids.has(`default-${String(i).padStart(2, '0')}`)).toBe(true);
    }
  });

  it('has unique non-empty ids and two distinct non-empty words per pair', () => {
    const seenIds = new Set<string>();

    for (const pair of DEFAULT_WORD_PAIRS) {
      expect(pair.id.trim().length).toBeGreaterThan(0);
      expect(seenIds.has(pair.id)).toBe(false);
      seenIds.add(pair.id);

      const [first, second] = pair.words;
      expect(first.trim()).toBe(first);
      expect(second.trim()).toBe(second);
      expect(first.length).toBeGreaterThan(0);
      expect(second.length).toBeGreaterThan(0);
      expect(normalizeWord(first)).not.toBe(normalizeWord(second));
    }
  });

  it('has no duplicate word pairs regardless of word order or casing/accents', () => {
    const seenKeys = new Set<string>();

    for (const pair of DEFAULT_WORD_PAIRS) {
      const normalized = [
        normalizeWord(pair.words[0]),
        normalizeWord(pair.words[1]),
      ].sort();
      const key = `${normalized[0]}|${normalized[1]}`;

      expect(seenKeys.has(key)).toBe(false);
      seenKeys.add(key);
    }
  });
});

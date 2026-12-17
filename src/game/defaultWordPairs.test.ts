import { DEFAULT_WORD_PAIRS } from './defaultWordPairs';

function normalizeWord(word: string): string {
  return word
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

describe('DEFAULT_WORD_PAIRS', () => {
  it('contains between 80 and 100 curated pt-BR word pairs', () => {
    expect(DEFAULT_WORD_PAIRS.length).toBeGreaterThanOrEqual(80);
    expect(DEFAULT_WORD_PAIRS.length).toBeLessThanOrEqual(100);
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

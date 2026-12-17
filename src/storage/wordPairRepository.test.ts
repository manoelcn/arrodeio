import { createMemoryKeyValueStore } from '../boundaries/keyValueStore';
import type { WordPair } from '../game/types';
import {
  addCustomWordPair,
  appendUsedWordPairId,
  countUsedWordPairsInPool,
  CUSTOM_WORD_PAIRS_KEY,
  deleteCustomWordPair,
  getActiveWordPairPool,
  loadCustomWordPairs,
  loadUsedWordPairIds,
  prepareWordPairsForDraw,
  resetUsedWordPairHistory,
  saveUsedWordPairIds,
  updateCustomWordPair,
  USED_WORD_PAIR_IDS_KEY,
  validateWordPair,
} from './wordPairRepository';

const SAMPLE_DEFAULTS: readonly WordPair[] = [
  { id: 'default-01', words: ['Café', 'Chá'] },
  { id: 'default-02', words: ['Praia', 'Piscina'] },
];

describe('wordPairRepository', () => {
  describe('validateWordPair', () => {
    it('accepts two distinct non-empty words and trims whitespace', () => {
      expect(validateWordPair(['  Pão  ', '  Bolo '], SAMPLE_DEFAULTS)).toEqual({
        valid: true,
        normalizedWords: ['Pão', 'Bolo'],
      });
    });

    it('rejects empty or whitespace-only words', () => {
      expect(validateWordPair(['', 'Bolo'], SAMPLE_DEFAULTS)).toEqual({
        valid: false,
        error: 'empty_word',
      });
      expect(validateWordPair(['Pão', '   '], SAMPLE_DEFAULTS)).toEqual({
        valid: false,
        error: 'empty_word',
      });
    });

    it('rejects two identical words after normalization (case, accents, punctuation, extra spaces)', () => {
      expect(validateWordPair(['Café', 'cafe'], SAMPLE_DEFAULTS)).toEqual({
        valid: false,
        error: 'identical_words',
      });
      expect(validateWordPair(['Pão de queijo', '  pao  de queijo! '], SAMPLE_DEFAULTS)).toEqual({
        valid: false,
        error: 'identical_words',
      });
    });

    it('rejects duplicate pairs regardless of order, casing, accents, or hyphens', () => {
      expect(validateWordPair(['cha', 'CAFE'], SAMPLE_DEFAULTS)).toEqual({
        valid: false,
        error: 'duplicate_pair',
      });
      expect(
        validateWordPair(
          ['Hambúrguer', 'Cachorro quente'],
          [{ id: 'default-34', words: ['Hambúrguer', 'Cachorro-quente'] }],
        ),
      ).toEqual({
        valid: false,
        error: 'duplicate_pair',
      });
    });

    it('allows keeping the same words when editing the existing pair itself', () => {
      expect(
        validateWordPair(['Café', 'Chá'], SAMPLE_DEFAULTS, 'default-01'),
      ).toEqual({
        valid: true,
        normalizedWords: ['Café', 'Chá'],
      });
    });
  });

  describe('custom word pairs CRUD via KeyValueStore', () => {
    it('creates, reloads, edits, and deletes custom pairs', async () => {
      const store = createMemoryKeyValueStore();

      expect(await loadCustomWordPairs(store)).toEqual([]);

      const created = await addCustomWordPair(
        store,
        ['Cuscuz', 'Tapioca'],
        SAMPLE_DEFAULTS,
      );
      expect(created.ok).toBe(true);
      if (!created.ok) return;

      expect(created.pair.words).toEqual(['Cuscuz', 'Tapioca']);
      expect(await loadCustomWordPairs(store)).toEqual([created.pair]);

      const updated = await updateCustomWordPair(
        store,
        created.pair.id,
        ['Cuscuz', 'Pamonha'],
        SAMPLE_DEFAULTS,
      );
      expect(updated.ok).toBe(true);
      if (!updated.ok) return;

      expect(updated.pair.words).toEqual(['Cuscuz', 'Pamonha']);
      expect(await loadCustomWordPairs(store)).toEqual([updated.pair]);

      const remaining = await deleteCustomWordPair(store, created.pair.id);
      expect(remaining).toEqual([]);
      expect(await loadCustomWordPairs(store)).toEqual([]);
    });

    it('blocks creating or editing into a duplicate of default or custom pairs', async () => {
      const store = createMemoryKeyValueStore();

      const dupDefault = await addCustomWordPair(
        store,
        ['cha', 'cafe'],
        SAMPLE_DEFAULTS,
      );
      expect(dupDefault).toEqual({ ok: false, error: 'duplicate_pair' });

      const first = await addCustomWordPair(store, ['Cuscuz', 'Tapioca'], SAMPLE_DEFAULTS);
      const second = await addCustomWordPair(store, ['Açaí', 'Cupuaçu'], SAMPLE_DEFAULTS);
      expect(first.ok && second.ok).toBe(true);
      if (!first.ok || !second.ok) return;

      const dupCustom = await addCustomWordPair(
        store,
        ['tapioca', 'CUSCUZ'],
        SAMPLE_DEFAULTS,
      );
      expect(dupCustom).toEqual({ ok: false, error: 'duplicate_pair' });

      const editIntoDup = await updateCustomWordPair(
        store,
        second.pair.id,
        ['Tapioca', 'Cuscuz'],
        SAMPLE_DEFAULTS,
      );
      expect(editIntoDup).toEqual({ ok: false, error: 'duplicate_pair' });
    });

    it('recovers gracefully from corrupted custom pairs storage', async () => {
      const corruptedStore = createMemoryKeyValueStore({
        [CUSTOM_WORD_PAIRS_KEY]: '{broken-json',
      });
      expect(await loadCustomWordPairs(corruptedStore)).toEqual([]);
    });
  });

  describe('deck filter and non-repeating history', () => {
    it('builds active pool for all pairs vs custom-only filter', () => {
      const customPairs: WordPair[] = [
        { id: 'custom-1', words: ['Cuscuz', 'Tapioca'] },
      ];

      expect(getActiveWordPairPool(SAMPLE_DEFAULTS, customPairs, 'all')).toEqual([
        ...SAMPLE_DEFAULTS,
        ...customPairs,
      ]);
      expect(getActiveWordPairPool(SAMPLE_DEFAULTS, customPairs, 'custom')).toEqual(
        customPairs,
      );
    });

    it('excludes already used pairs and automatically resets active pool history when exhausted', async () => {
      const store = createMemoryKeyValueStore();
      const customPairs: WordPair[] = [
        { id: 'custom-1', words: ['Cuscuz', 'Tapioca'] },
      ];
      const allPool = getActiveWordPairPool(SAMPLE_DEFAULTS, customPairs, 'all');

      // Draw 1st pair
      let used = await loadUsedWordPairIds(store);
      let prep = prepareWordPairsForDraw(allPool, used);
      expect(prep.didResetHistory).toBe(false);
      expect(prep.availablePairs.map((p) => p.id)).toEqual([
        'default-01',
        'default-02',
        'custom-1',
      ]);
      used = appendUsedWordPairId(prep.baseUsedPairIds, 'default-01');
      await saveUsedWordPairIds(store, used);
      expect(countUsedWordPairsInPool(allPool, used)).toBe(1);

      // Draw 2nd pair: default-01 excluded
      prep = prepareWordPairsForDraw(allPool, used);
      expect(prep.didResetHistory).toBe(false);
      expect(prep.availablePairs.map((p) => p.id)).toEqual([
        'default-02',
        'custom-1',
      ]);
      used = appendUsedWordPairId(prep.baseUsedPairIds, 'default-02');
      await saveUsedWordPairIds(store, used);

      // Draw 3rd pair: only custom-1 remains
      prep = prepareWordPairsForDraw(allPool, used);
      expect(prep.didResetHistory).toBe(false);
      expect(prep.availablePairs.map((p) => p.id)).toEqual(['custom-1']);
      used = appendUsedWordPairId(prep.baseUsedPairIds, 'custom-1');
      await saveUsedWordPairIds(store, used);
      expect(countUsedWordPairsInPool(allPool, used)).toBe(3);

      // 4th draw: all pairs in pool exhausted -> automatic reset!
      prep = prepareWordPairsForDraw(allPool, used);
      expect(prep.didResetHistory).toBe(true);
      expect(prep.baseUsedPairIds).toEqual([]);
      expect(prep.availablePairs.map((p) => p.id)).toEqual([
        'default-01',
        'default-02',
        'custom-1',
      ]);

      // Recording the newly drawn pair persists the fresh history
      used = appendUsedWordPairId(prep.baseUsedPairIds, 'default-02');
      await saveUsedWordPairIds(store, used);
      expect(await loadUsedWordPairIds(store)).toEqual(['default-02']);
    });

    it('resets only the active custom pool when custom-only filter is exhausted', () => {
      const customPool: WordPair[] = [
        { id: 'custom-1', words: ['Cuscuz', 'Tapioca'] },
      ];
      const used = ['default-01', 'custom-1'];

      const prep = prepareWordPairsForDraw(customPool, used);
      expect(prep.didResetHistory).toBe(true);
      expect(prep.baseUsedPairIds).toEqual(['default-01']);
      expect(prep.availablePairs).toEqual(customPool);
    });

    it('clears persisted history on manual reset and handles corrupted history', async () => {
      const store = createMemoryKeyValueStore();
      await saveUsedWordPairIds(store, appendUsedWordPairId([], 'default-01'));
      expect(await loadUsedWordPairIds(store)).toEqual(['default-01']);

      await resetUsedWordPairHistory(store);
      expect(await loadUsedWordPairIds(store)).toEqual([]);

      const corruptedStore = createMemoryKeyValueStore({
        [USED_WORD_PAIR_IDS_KEY]: 'not-json',
      });
      expect(await loadUsedWordPairIds(corruptedStore)).toEqual([]);
    });
  });
});

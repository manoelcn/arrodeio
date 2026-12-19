import { useEffect, useMemo, useState } from 'react';
import type { KeyValueStore } from '../boundaries/keyValueStore';
import type { WordPair, WordPairDeckFilter } from '../game/types';
import type { WordPairActionResult } from '../screens/WordPairsScreen';
import {
  addCustomWordPair,
  appendUsedWordPairId,
  countUsedWordPairsInPool,
  deleteCustomWordPair,
  getActiveWordPairPool,
  loadCustomWordPairs,
  loadUsedWordPairIds,
  prepareWordPairsForDraw,
  resetUsedWordPairHistory,
  saveUsedWordPairIds,
  updateCustomWordPair,
} from '../storage/wordPairRepository';

export function useWordPairs(
  store: KeyValueStore,
  defaultPairs: readonly WordPair[],
) {
  const [customPairs, setCustomPairs] = useState<WordPair[]>([]);
  const [usedPairIds, setUsedPairIds] = useState<string[]>([]);
  const [deckFilter, setDeckFilter] = useState<WordPairDeckFilter>('all');

  useEffect(() => {
    let active = true;
    void Promise.all([
      loadCustomWordPairs(store),
      loadUsedWordPairIds(store),
    ])
      .then(([loadedCustomPairs, loadedUsedIds]) => {
        if (!active) {
          return;
        }
        if (loadedCustomPairs.length > 0) {
          setCustomPairs((current) =>
            current.length === 0 ? loadedCustomPairs : current,
          );
        }
        if (loadedUsedIds.length > 0) {
          setUsedPairIds((current) =>
            current.length === 0 ? loadedUsedIds : current,
          );
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [store]);

  const effectiveDeckFilter: WordPairDeckFilter =
    customPairs.length === 0 ? 'all' : deckFilter;

  const allPairs = useMemo(
    () => [...defaultPairs, ...customPairs],
    [defaultPairs, customPairs],
  );

  const usedPairCount = useMemo(
    () => countUsedWordPairsInPool(allPairs, usedPairIds),
    [allPairs, usedPairIds],
  );

  const prepareDraw = () => {
    const activePool = getActiveWordPairPool(
      defaultPairs,
      customPairs,
      effectiveDeckFilter,
    );
    return prepareWordPairsForDraw(activePool, usedPairIds);
  };

  const commitDrawnPair = (baseUsedPairIds: readonly string[], drawnPairId: string) => {
    const nextUsedIds = appendUsedWordPairId(baseUsedPairIds, drawnPairId);
    setUsedPairIds(nextUsedIds);
    void saveUsedWordPairIds(store, nextUsedIds).catch(() => {});
  };

  const addPair = async (
    words: readonly [string, string],
  ): Promise<WordPairActionResult> => {
    const result = await addCustomWordPair(store, words, defaultPairs);
    if (!result.ok) {
      return { ok: false, error: result.error };
    }
    setCustomPairs(result.pairs);
    return { ok: true };
  };

  const updatePair = async (
    id: string,
    words: readonly [string, string],
  ): Promise<WordPairActionResult> => {
    const result = await updateCustomWordPair(store, id, words, defaultPairs);
    if (!result.ok) {
      return { ok: false, error: result.error };
    }
    setCustomPairs(result.pairs);
    return { ok: true };
  };

  const deletePair = async (id: string): Promise<void> => {
    const nextPairs = await deleteCustomWordPair(store, id);
    setCustomPairs(nextPairs);
    setUsedPairIds((current) => current.filter((usedId) => usedId !== id));
    if (nextPairs.length === 0) {
      setDeckFilter('all');
    }
  };

  const resetHistory = async (): Promise<void> => {
    await resetUsedWordPairHistory(store);
    setUsedPairIds([]);
  };

  return {
    customPairs,
    effectiveDeckFilter,
    usedPairIds,
    usedPairCount,
    setDeckFilter,
    prepareDraw,
    commitDrawnPair,
    addPair,
    updatePair,
    deletePair,
    resetHistory,
  };
}

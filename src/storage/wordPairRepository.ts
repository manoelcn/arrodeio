import type { KeyValueStore } from '../boundaries/keyValueStore';
import { DEFAULT_WORD_PAIRS } from '../game/defaultWordPairs';
import type {
  WordPair,
  WordPairDeckFilter,
  WordPairValidationError,
  WordPairValidationResult,
} from '../game/types';

export const CUSTOM_WORD_PAIRS_KEY = 'arrodeio:custom_word_pairs';
export const USED_WORD_PAIR_IDS_KEY = 'arrodeio:used_word_pair_ids';

let customPairCounter = 0;

function normalizeWordForComparison(text: string): string {
  return text
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildPairComparisonKey(first: string, second: string): string {
  const pair = [
    normalizeWordForComparison(first),
    normalizeWordForComparison(second),
  ].sort();
  return `${pair[0]}|${pair[1]}`;
}

export function validateWordPair(
  rawWords: readonly [string, string],
  existingPairs: readonly WordPair[],
  editingPairId?: string,
): WordPairValidationResult {
  const first = rawWords[0].trim();
  const second = rawWords[1].trim();

  if (first.length === 0 || second.length === 0) {
    return { valid: false, error: 'empty_word' };
  }

  const normalizedFirst = normalizeWordForComparison(first);
  const normalizedSecond = normalizeWordForComparison(second);
  if (normalizedFirst.length === 0 || normalizedSecond.length === 0) {
    return { valid: false, error: 'empty_word' };
  }

  if (normalizedFirst === normalizedSecond) {
    return { valid: false, error: 'identical_words' };
  }

  const candidateKey = buildPairComparisonKey(first, second);
  const hasDuplicate = existingPairs.some(
    (pair) =>
      pair.id !== editingPairId &&
      buildPairComparisonKey(pair.words[0], pair.words[1]) === candidateKey,
  );
  if (hasDuplicate) {
    return { valid: false, error: 'duplicate_pair' };
  }

  return { valid: true, normalizedWords: [first, second] };
}

function isValidStoredWordPair(value: unknown): value is WordPair {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.id !== 'string' || candidate.id.trim().length === 0) {
    return false;
  }
  if (!Array.isArray(candidate.words) || candidate.words.length !== 2) {
    return false;
  }
  return (
    typeof candidate.words[0] === 'string' &&
    typeof candidate.words[1] === 'string' &&
    candidate.words[0].trim().length > 0 &&
    candidate.words[1].trim().length > 0
  );
}

export async function loadCustomWordPairs(
  store: KeyValueStore,
): Promise<WordPair[]> {
  const raw = await store.getItem(CUSTOM_WORD_PAIRS_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isValidStoredWordPair).map((pair) => ({
      id: pair.id.trim(),
      words: [pair.words[0].trim(), pair.words[1].trim()] as const,
    }));
  } catch {
    return [];
  }
}

export async function saveCustomWordPairs(
  store: KeyValueStore,
  pairs: readonly WordPair[],
): Promise<void> {
  await store.setItem(CUSTOM_WORD_PAIRS_KEY, JSON.stringify(pairs));
}

function generateCustomPairId(existingPairs: readonly WordPair[]): string {
  const existingIds = new Set(existingPairs.map((pair) => pair.id));
  let id: string;
  do {
    customPairCounter += 1;
    id = `custom-${Date.now()}-${customPairCounter}`;
  } while (existingIds.has(id));
  return id;
}

export type SaveCustomWordPairResult =
  | { readonly ok: true; readonly pair: WordPair; readonly pairs: WordPair[] }
  | { readonly ok: false; readonly error: WordPairValidationError };

export async function addCustomWordPair(
  store: KeyValueStore,
  words: readonly [string, string],
  defaultPairs: readonly WordPair[] = DEFAULT_WORD_PAIRS,
): Promise<SaveCustomWordPairResult> {
  const currentPairs = await loadCustomWordPairs(store);
  const validation = validateWordPair(words, [...defaultPairs, ...currentPairs]);
  if (!validation.valid) {
    return { ok: false, error: validation.error };
  }

  const pair: WordPair = {
    id: generateCustomPairId(currentPairs),
    words: validation.normalizedWords,
  };
  const nextPairs = [...currentPairs, pair];
  await saveCustomWordPairs(store, nextPairs);
  return { ok: true, pair, pairs: nextPairs };
}

export type UpdateCustomWordPairResult =
  | { readonly ok: true; readonly pair: WordPair; readonly pairs: WordPair[] }
  | {
      readonly ok: false;
      readonly error: WordPairValidationError | 'not_found';
    };

export async function updateCustomWordPair(
  store: KeyValueStore,
  id: string,
  words: readonly [string, string],
  defaultPairs: readonly WordPair[] = DEFAULT_WORD_PAIRS,
): Promise<UpdateCustomWordPairResult> {
  const currentPairs = await loadCustomWordPairs(store);
  const targetIndex = currentPairs.findIndex((pair) => pair.id === id);
  if (targetIndex === -1) {
    return { ok: false, error: 'not_found' };
  }

  const validation = validateWordPair(
    words,
    [...defaultPairs, ...currentPairs],
    id,
  );
  if (!validation.valid) {
    return { ok: false, error: validation.error };
  }

  const updatedPair: WordPair = {
    id,
    words: validation.normalizedWords,
  };
  const nextPairs = currentPairs.map((pair) =>
    pair.id === id ? updatedPair : pair,
  );
  await saveCustomWordPairs(store, nextPairs);
  return { ok: true, pair: updatedPair, pairs: nextPairs };
}

export async function deleteCustomWordPair(
  store: KeyValueStore,
  id: string,
): Promise<WordPair[]> {
  const currentPairs = await loadCustomWordPairs(store);
  const nextPairs = currentPairs.filter((pair) => pair.id !== id);
  await saveCustomWordPairs(store, nextPairs);

  const usedIds = await loadUsedWordPairIds(store);
  if (usedIds.includes(id)) {
    await saveUsedWordPairIds(
      store,
      usedIds.filter((usedId) => usedId !== id),
    );
  }

  return nextPairs;
}

export async function loadUsedWordPairIds(
  store: KeyValueStore,
): Promise<string[]> {
  const raw = await store.getItem(USED_WORD_PAIR_IDS_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const unique: string[] = [];
    const seen = new Set<string>();
    for (const item of parsed) {
      if (typeof item === 'string') {
        const trimmed = item.trim();
        if (trimmed.length > 0 && !seen.has(trimmed)) {
          seen.add(trimmed);
          unique.push(trimmed);
        }
      }
    }
    return unique;
  } catch {
    return [];
  }
}

export async function saveUsedWordPairIds(
  store: KeyValueStore,
  ids: readonly string[],
): Promise<void> {
  const unique = Array.from(
    new Set(ids.map((id) => id.trim()).filter((id) => id.length > 0)),
  );
  await store.setItem(USED_WORD_PAIR_IDS_KEY, JSON.stringify(unique));
}

export async function resetUsedWordPairHistory(
  store: KeyValueStore,
): Promise<void> {
  await saveUsedWordPairIds(store, []);
}

export function getActiveWordPairPool(
  defaultPairs: readonly WordPair[],
  customPairs: readonly WordPair[],
  filter: WordPairDeckFilter,
): WordPair[] {
  if (filter === 'custom') {
    return [...customPairs];
  }
  return [...defaultPairs, ...customPairs];
}

export interface PreparedWordPairDraw {
  readonly availablePairs: WordPair[];
  readonly baseUsedPairIds: string[];
  readonly didResetHistory: boolean;
}

export function prepareWordPairsForDraw(
  pool: readonly WordPair[],
  usedPairIds: readonly string[],
): PreparedWordPairDraw {
  if (pool.length === 0) {
    return {
      availablePairs: [],
      baseUsedPairIds: [...usedPairIds],
      didResetHistory: false,
    };
  }

  const usedSet = new Set(usedPairIds);
  const unused = pool.filter((pair) => !usedSet.has(pair.id));

  if (unused.length > 0) {
    return {
      availablePairs: unused,
      baseUsedPairIds: [...usedPairIds],
      didResetHistory: false,
    };
  }

  const poolIds = new Set(pool.map((pair) => pair.id));
  const remainingUsed = usedPairIds.filter((id) => !poolIds.has(id));

  return {
    availablePairs: [...pool],
    baseUsedPairIds: remainingUsed,
    didResetHistory: true,
  };
}

export async function recordDrawnWordPair(
  store: KeyValueStore,
  baseUsedPairIds: readonly string[],
  drawnPairId: string,
): Promise<string[]> {
  const nextUsedIds = baseUsedPairIds.includes(drawnPairId)
    ? [...baseUsedPairIds]
    : [...baseUsedPairIds, drawnPairId];
  await saveUsedWordPairIds(store, nextUsedIds);
  return nextUsedIds;
}

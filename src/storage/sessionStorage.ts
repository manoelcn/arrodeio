import type { KeyValueStore } from '../boundaries/keyValueStore';
import { readJsonArray } from './readJsonArray';

export const LAST_SESSION_NAMES_KEY = 'arrodeio:last_session_names';

export async function loadLastSessionNames(
  store: KeyValueStore,
): Promise<string[]> {
  const parsed = await readJsonArray(store, LAST_SESSION_NAMES_KEY);
  return parsed
    .filter((item): item is string => typeof item === 'string')
    .map((name) => name.trim())
    .filter((name) => name.length > 0);
}

export async function saveLastSessionNames(
  store: KeyValueStore,
  names: readonly string[],
): Promise<void> {
  const normalized = names
    .map((name) => name.trim())
    .filter((name) => name.length > 0);
  await store.setItem(LAST_SESSION_NAMES_KEY, JSON.stringify(normalized));
}

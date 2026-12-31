import type { KeyValueStore } from '../boundaries/keyValueStore';
import { readJsonArray } from './readJsonArray';

export const LAST_SESSION_NAMES_KEY = 'arrodeio:last_session_names';
export const ALLOW_ALUADO_FIRST_ROUND_START_KEY =
  'arrodeio:allow_aluado_first_round_start';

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

export async function loadAllowAluadoFirstRoundStart(
  store: KeyValueStore,
): Promise<boolean> {
  const raw = await store.getItem(ALLOW_ALUADO_FIRST_ROUND_START_KEY);
  return raw === 'true';
}

export async function saveAllowAluadoFirstRoundStart(
  store: KeyValueStore,
  allowed: boolean,
): Promise<void> {
  await store.setItem(
    ALLOW_ALUADO_FIRST_ROUND_START_KEY,
    allowed ? 'true' : 'false',
  );
}

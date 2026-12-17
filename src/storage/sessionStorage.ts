import type { KeyValueStore } from '../boundaries/keyValueStore';

export const LAST_SESSION_NAMES_KEY = 'arrodeio:last_session_names';

export async function loadLastSessionNames(
  store: KeyValueStore,
): Promise<string[]> {
  const raw = await store.getItem(LAST_SESSION_NAMES_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter((item): item is string => typeof item === 'string')
      .map((name) => name.trim())
      .filter((name) => name.length > 0);
  } catch {
    return [];
  }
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

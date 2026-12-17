import type { KeyValueStore } from '../boundaries/keyValueStore';

export async function readJsonArray(
  store: KeyValueStore,
  key: string,
): Promise<unknown[]> {
  const raw = await store.getItem(key);
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

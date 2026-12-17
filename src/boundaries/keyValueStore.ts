export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export function createMemoryKeyValueStore(
  initialEntries: Record<string, string> = {},
): KeyValueStore {
  const storage = new Map<string, string>(Object.entries(initialEntries));

  return {
    async getItem(key: string): Promise<string | null> {
      return storage.has(key) ? (storage.get(key) ?? null) : null;
    },
    async setItem(key: string, value: string): Promise<void> {
      storage.set(key, value);
    },
    async removeItem(key: string): Promise<void> {
      storage.delete(key);
    },
  };
}

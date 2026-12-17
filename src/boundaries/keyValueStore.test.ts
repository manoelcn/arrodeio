import {
  createMemoryKeyValueStore,
  type KeyValueStore,
} from './keyValueStore';

describe('KeyValueStore (in-memory boundary)', () => {
  it('returns null for missing keys and persists set values until removed', async () => {
    const store: KeyValueStore = createMemoryKeyValueStore();

    expect(await store.getItem('players')).toBeNull();

    await store.setItem('players', '["Ana","Beto","Caio"]');
    expect(await store.getItem('players')).toBe('["Ana","Beto","Caio"]');

    await store.removeItem('players');
    expect(await store.getItem('players')).toBeNull();
  });

  it('supports seeding initial values without sharing mutable references', async () => {
    const initial = { lastSession: '["Ana","Beto","Caio"]' };
    const store = createMemoryKeyValueStore(initial);

    initial.lastSession = 'changed';
    expect(await store.getItem('lastSession')).toBe('["Ana","Beto","Caio"]');
  });
});

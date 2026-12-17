import { createMemoryKeyValueStore } from '../boundaries/keyValueStore';
import {
  LAST_SESSION_NAMES_KEY,
  loadLastSessionNames,
  saveLastSessionNames,
} from './sessionStorage';

describe('sessionStorage (KeyValueStore boundary)', () => {
  it('returns an empty list when no previous session was saved', async () => {
    const store = createMemoryKeyValueStore();

    expect(await loadLastSessionNames(store)).toEqual([]);
  });

  it('persists and reloads the list of player names from the last session', async () => {
    const store = createMemoryKeyValueStore();

    await saveLastSessionNames(store, ['Ana', 'Beto', 'Caio', 'Duda']);

    expect(await loadLastSessionNames(store)).toEqual([
      'Ana',
      'Beto',
      'Caio',
      'Duda',
    ]);
  });

  it('overwrites previously saved names when a new session starts', async () => {
    const store = createMemoryKeyValueStore();

    await saveLastSessionNames(store, ['Ana', 'Beto', 'Caio']);
    await saveLastSessionNames(store, ['Eva', 'Fábio', 'Gabi', 'Hugo']);

    expect(await loadLastSessionNames(store)).toEqual([
      'Eva',
      'Fábio',
      'Gabi',
      'Hugo',
    ]);
  });

  it('returns an empty list when stored data is corrupted or not an array of strings', async () => {
    const corruptedStore = createMemoryKeyValueStore({
      [LAST_SESSION_NAMES_KEY]: '{invalid-json',
    });
    expect(await loadLastSessionNames(corruptedStore)).toEqual([]);

    const wrongTypeStore = createMemoryKeyValueStore({
      [LAST_SESSION_NAMES_KEY]: JSON.stringify({ names: ['Ana'] }),
    });
    expect(await loadLastSessionNames(wrongTypeStore)).toEqual([]);
  });
});

import { createSequenceRandomSource } from '../boundaries/randomSource';
import { DEFAULT_WORD_PAIRS } from './defaultWordPairs';
import {
  eliminatePlayer,
  hideAndAdvanceReveal,
  revealCurrentPlayerWord,
  startMatch,
  validatePlayerNames,
} from './engine';
import type { WordPair } from './types';

describe('validatePlayerNames', () => {
  it('accepts between 3 and 16 distinct non-empty names', () => {
    expect(validatePlayerNames(['Ana', 'Beto', 'Caio'])).toEqual({
      valid: true,
      normalizedNames: ['Ana', 'Beto', 'Caio'],
    });

    const sixteenNames = Array.from({ length: 16 }, (_, i) => `Jogador ${i + 1}`);
    expect(validatePlayerNames(sixteenNames).valid).toBe(true);
  });

  it('rejects fewer than 3 or more than 16 players', () => {
    expect(validatePlayerNames(['Ana', 'Beto'])).toEqual({
      valid: false,
      error: 'too_few_players',
    });

    const seventeenNames = Array.from({ length: 17 }, (_, i) => `Jogador ${i + 1}`);
    expect(validatePlayerNames(seventeenNames)).toEqual({
      valid: false,
      error: 'too_many_players',
    });
  });

  it('rejects empty or whitespace-only names', () => {
    expect(validatePlayerNames(['Ana', '   ', 'Caio'])).toEqual({
      valid: false,
      error: 'empty_name',
    });
  });

  it('rejects duplicate names ignoring surrounding spaces and case', () => {
    expect(validatePlayerNames(['Ana', 'Beto', ' ana '])).toEqual({
      valid: false,
      error: 'duplicate_name',
    });
  });
});

describe('startMatch and secret word reveal flow', () => {
  const samplePairs: readonly WordPair[] = [
    { id: 'pair-1', words: ['Café', 'Chá'] },
    { id: 'pair-2', words: ['Praia', 'Piscina'] },
  ];

  it('draws a word pair, assigns sides randomly, distributes roles, and starts hidden reveal', () => {
    // 0.7 -> pair index 1 ('Praia', 'Piscina'); 0.8 -> swap sides (civil='Piscina', gaiato='Praia')
    const random = createSequenceRandomSource([0.7, 0.8, 0.2, 0.6, 0.1]);

    const match = startMatch({
      playerNames: ['Ana', 'Beto', 'Caio', 'Duda'],
      wordPairs: samplePairs,
      random,
    });

    expect(match.phase).toBe('reveal');
    expect(match.wordPairId).toBe('pair-2');
    expect(match.civilWord).toBe('Piscina');
    expect(match.gaiatoWord).toBe('Praia');
    expect(match.revealIndex).toBe(0);
    expect(match.isWordVisible).toBe(false);
    expect(match.players).toHaveLength(4);

    const civils = match.players.filter((p) => p.role === 'civil');
    const gaiatos = match.players.filter((p) => p.role === 'gaiato');
    expect(civils).toHaveLength(3);
    expect(gaiatos).toHaveLength(1);
    expect(civils.every((p) => p.word === 'Piscina')).toBe(true);
    expect(gaiatos.every((p) => p.word === 'Praia')).toBe(true);
  });

  it('reveals and hides each player word in order, then starts round 1 with a random starter', () => {
    const random = createSequenceRandomSource([0.0, 0.0, 0.5, 0.5, 0.5]);
    let match = startMatch({
      playerNames: ['Ana', 'Beto', 'Caio'],
      wordPairs: samplePairs,
      random,
    });

    for (let i = 0; i < 3; i += 1) {
      expect(match.phase).toBe('reveal');
      expect(match.revealIndex).toBe(i);
      expect(match.isWordVisible).toBe(false);

      match = revealCurrentPlayerWord(match);
      expect(match.isWordVisible).toBe(true);

      match = hideAndAdvanceReveal(match, createSequenceRandomSource([0.5]));
    }

    expect(match.phase).toBe('round');
    expect(match.roundNumber).toBe(1);
    expect(match.isWordVisible).toBe(false);
    // 0.5 * 3 = 1 -> second player ('Beto')
    expect(match.startingPlayerId).toBe(match.players[1].id);
  });

  it('includes a valid initial set of Pares Padrão in pt-BR', () => {
    expect(DEFAULT_WORD_PAIRS.length).toBeGreaterThanOrEqual(10);
    const ids = new Set(DEFAULT_WORD_PAIRS.map((pair) => pair.id));
    expect(ids.size).toBe(DEFAULT_WORD_PAIRS.length);
    for (const pair of DEFAULT_WORD_PAIRS) {
      expect(pair.words[0].trim().length).toBeGreaterThan(0);
      expect(pair.words[1].trim().length).toBeGreaterThan(0);
      expect(pair.words[0].toLowerCase()).not.toBe(pair.words[1].toLowerCase());
    }
  });
});

describe('eliminatePlayer and win conditions', () => {
  const samplePairs: readonly WordPair[] = [{ id: 'pair-1', words: ['Café', 'Chá'] }];

  function startInRound(playerNames: string[], randomValues: number[]) {
    const random = createSequenceRandomSource(randomValues);
    let match = startMatch({ playerNames, wordPairs: samplePairs, random });
    for (let i = 0; i < playerNames.length; i += 1) {
      match = revealCurrentPlayerWord(match);
      match = hideAndAdvanceReveal(match, createSequenceRandomSource([0]));
    }
    return match;
  }

  it('ends the match with Civis winning when the last Gaiato is eliminated', () => {
    const match = startInRound(['Ana', 'Beto', 'Caio', 'Duda'], [0.0, 0.0, 0.99, 0.99, 0.99]);
    const gaiato = match.players.find((p) => p.role === 'gaiato')!;

    const finished = eliminatePlayer(match, gaiato.id, createSequenceRandomSource([0]));

    expect(finished.phase).toBe('finished');
    expect(finished.winner).toBe('civil');
    expect(finished.winReason).toBe('all_gaiatos_eliminated');
    expect(finished.lastEliminatedPlayer?.id).toBe(gaiato.id);
    expect(finished.lastEliminatedPlayer?.role).toBe('gaiato');
    expect(finished.players.find((p) => p.id === gaiato.id)?.alive).toBe(false);
  });

  it('advances to the next round and picks a new alive starter when neither faction has won yet', () => {
    // 4 players -> 3 civils, 1 gaiato. Eliminating 1 civil leaves 2 civils and 1 gaiato -> continues!
    const match = startInRound(['Ana', 'Beto', 'Caio', 'Duda'], [0.0, 0.0, 0.99, 0.99, 0.99]);
    const firstCivil = match.players.find((p) => p.role === 'civil')!;

    const nextRound = eliminatePlayer(match, firstCivil.id, createSequenceRandomSource([0.99]));

    expect(nextRound.phase).toBe('round');
    expect(nextRound.roundNumber).toBe(2);
    expect(nextRound.winner).toBeNull();
    expect(nextRound.lastEliminatedPlayer?.id).toBe(firstCivil.id);
    expect(nextRound.lastEliminatedPlayer?.role).toBe('civil');

    const aliveIds = nextRound.players.filter((p) => p.alive).map((p) => p.id);
    expect(aliveIds).not.toContain(firstCivil.id);
    expect(aliveIds).toContain(nextRound.startingPlayerId);
  });

  it('ends the match with Gaiatos winning when at most 1 Civil remains alive', () => {
    // 3 players -> 2 civils, 1 gaiato. Eliminating 1 civil leaves 1 civil and 1 gaiato -> Gaiatos win!
    const match = startInRound(['Ana', 'Beto', 'Caio'], [0.0, 0.0, 0.99, 0.99]);
    const civil = match.players.find((p) => p.role === 'civil')!;

    const finished = eliminatePlayer(match, civil.id, createSequenceRandomSource([0]));

    expect(finished.phase).toBe('finished');
    expect(finished.winner).toBe('gaiato');
    expect(finished.winReason).toBe('civils_outnumbered');
    expect(finished.lastEliminatedPlayer?.id).toBe(civil.id);
    expect(finished.lastEliminatedPlayer?.role).toBe('civil');
  });

  it('rejects eliminating an already eliminated or unknown player', () => {
    const match = startInRound(['Ana', 'Beto', 'Caio', 'Duda'], [0.0, 0.0, 0.99, 0.99, 0.99]);
    const civil = match.players.find((p) => p.role === 'civil')!;
    const afterElim = eliminatePlayer(match, civil.id, createSequenceRandomSource([0]));

    expect(() => eliminatePlayer(afterElim, civil.id)).toThrow();
    expect(() => eliminatePlayer(afterElim, 'unknown-id')).toThrow();
  });
});

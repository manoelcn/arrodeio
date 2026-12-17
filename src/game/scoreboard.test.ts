import { createSequenceRandomSource } from '../boundaries/randomSource';
import {
  eliminatePlayer,
  hideAndAdvanceReveal,
  revealCurrentPlayerWord,
  startMatch,
  submitAluadoGuess,
} from './engine';
import {
  applyMatchToScoreboard,
  calculateMatchPoints,
} from './scoreboard';
import type { MatchState, RoleCounts, WordPair } from './types';

const TEST_PAIRS: readonly WordPair[] = [
  { id: 'p1', words: ['Café', 'Chá'] },
];

function startMatchInRound(
  playerNames: readonly string[],
  randomValues: number[],
  roleCounts?: RoleCounts,
): MatchState {
  const random = createSequenceRandomSource(randomValues);
  let match: MatchState = startMatch({
    playerNames,
    roleCounts,
    wordPairs: TEST_PAIRS,
    random,
  });

  for (let i = 0; i < playerNames.length; i += 1) {
    match = revealCurrentPlayerWord(match);
    match = hideAndAdvanceReveal(match, createSequenceRandomSource([0.0]));
  }
  return match;
}

describe('calculateMatchPoints', () => {
  it('awards +2 to all Civis (alive or eliminated) when Civis win', () => {
    // 4 players: Ana(C), Beto(C), Caio(C), Duda(G)
    const round1 = startMatchInRound(
      ['Ana', 'Beto', 'Caio', 'Duda'],
      [0.0, 0.0, 0.99, 0.99, 0.99],
    );
    // Eliminate Ana (Civil) first, then Duda (Gaiato) -> Civis win
    const round2 = eliminatePlayer(
      round1,
      'player-1',
      createSequenceRandomSource([0.0]),
    );
    const finished = eliminatePlayer(
      round2,
      'player-4',
      createSequenceRandomSource([0.0]),
    );

    expect(finished.phase).toBe('finished');
    if (finished.phase !== 'finished') throw new Error('Expected finished phase');
    expect(finished.winner).toBe('civil');
    expect(calculateMatchPoints(finished)).toEqual([
      { playerId: 'player-1', playerName: 'Ana', pointsEarned: 2 },
      { playerId: 'player-2', playerName: 'Beto', pointsEarned: 2 },
      { playerId: 'player-3', playerName: 'Caio', pointsEarned: 2 },
      { playerId: 'player-4', playerName: 'Duda', pointsEarned: 0 },
    ]);
  });

  it('awards +10 to all Gaiatos (alive or eliminated) when Gaiatos win', () => {
    // 7 players: P1..P4(C), P5..P6(G), P7(A) — use 2 Gaiatos, 0 Aluados for 6 players: P1..P4(C), P5..P6(G)
    const round1 = startMatchInRound(
      ['Ana', 'Beto', 'Caio', 'Duda', 'Eva', 'Fábio'],
      [0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.99],
      { gaiatos: 2, aluados: 0 },
    );
    // Eliminate Eva (Gaiato), then eliminate 3 Civis -> 1 Civil + 1 Gaiato -> Gaiatos win
    let match = eliminatePlayer(round1, 'player-5', createSequenceRandomSource([0.0]));
    match = eliminatePlayer(match, 'player-1', createSequenceRandomSource([0.0]));
    match = eliminatePlayer(match, 'player-2', createSequenceRandomSource([0.0]));
    match = eliminatePlayer(match, 'player-3', createSequenceRandomSource([0.0]));

    expect(match.phase).toBe('finished');
    if (match.phase !== 'finished') throw new Error('Expected finished phase');
    expect(match.winner).toBe('gaiato');
    expect(calculateMatchPoints(match)).toEqual([
      { playerId: 'player-1', playerName: 'Ana', pointsEarned: 0 },
      { playerId: 'player-2', playerName: 'Beto', pointsEarned: 0 },
      { playerId: 'player-3', playerName: 'Caio', pointsEarned: 0 },
      { playerId: 'player-4', playerName: 'Duda', pointsEarned: 0 },
      { playerId: 'player-5', playerName: 'Eva', pointsEarned: 10 },
      { playerId: 'player-6', playerName: 'Fábio', pointsEarned: 10 },
    ]);
  });

  it('awards +6 to all Aluados (alive or eliminated) when Aluados win by survival', () => {
    // 6 players: P1..P4(C), P5..P6(A)
    const round1 = startMatchInRound(
      ['Ana', 'Beto', 'Caio', 'Duda', 'Eva', 'Fábio'],
      [0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.99],
      { gaiatos: 0, aluados: 2 },
    );
    // Eliminate Eva (Aluado) and miss guess, then eliminate 3 Civis -> 1 Civil + 1 Aluado -> Aluados win by survival
    let match = eliminatePlayer(round1, 'player-5', createSequenceRandomSource([0.0]));
    match = submitAluadoGuess(match, 'Errado', createSequenceRandomSource([0.0]));
    match = eliminatePlayer(match, 'player-1', createSequenceRandomSource([0.0]));
    match = eliminatePlayer(match, 'player-2', createSequenceRandomSource([0.0]));
    match = eliminatePlayer(match, 'player-3', createSequenceRandomSource([0.0]));

    expect(match.phase).toBe('finished');
    if (match.phase !== 'finished') throw new Error('Expected finished phase');
    expect(match.winner).toBe('aluado');
    expect(match.winReason).toBe('civils_outnumbered');
    expect(calculateMatchPoints(match)).toEqual([
      { playerId: 'player-1', playerName: 'Ana', pointsEarned: 0 },
      { playerId: 'player-2', playerName: 'Beto', pointsEarned: 0 },
      { playerId: 'player-3', playerName: 'Caio', pointsEarned: 0 },
      { playerId: 'player-4', playerName: 'Duda', pointsEarned: 0 },
      { playerId: 'player-5', playerName: 'Eva', pointsEarned: 6 },
      { playerId: 'player-6', playerName: 'Fábio', pointsEarned: 6 },
    ]);
  });

  it('awards +6 exclusively to the Aluado who guessed correctly when there are multiple Aluados', () => {
    // 6 players: Ana..Duda(C), Eva(A), Fábio(A)
    const round1 = startMatchInRound(
      ['Ana', 'Beto', 'Caio', 'Duda', 'Eva', 'Fábio'],
      [0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.99],
      { gaiatos: 0, aluados: 2 },
    );
    // Eliminate Eva (Aluado) and she guesses 'Café' correctly
    const guessPhase = eliminatePlayer(
      round1,
      'player-5',
      createSequenceRandomSource([0.0]),
    );
    const finished = submitAluadoGuess(
      guessPhase,
      'Café',
      createSequenceRandomSource([0.0]),
    );

    expect(finished.phase).toBe('finished');
    if (finished.phase !== 'finished') throw new Error('Expected finished phase');
    expect(finished.winner).toBe('aluado');
    expect(finished.winReason).toBe('aluado_guess_correct');
    expect(calculateMatchPoints(finished)).toEqual([
      { playerId: 'player-1', playerName: 'Ana', pointsEarned: 0 },
      { playerId: 'player-2', playerName: 'Beto', pointsEarned: 0 },
      { playerId: 'player-3', playerName: 'Caio', pointsEarned: 0 },
      { playerId: 'player-4', playerName: 'Duda', pointsEarned: 0 },
      { playerId: 'player-5', playerName: 'Eva', pointsEarned: 6 },
      { playerId: 'player-6', playerName: 'Fábio', pointsEarned: 0 },
    ]);
  });

  it('awards +10 to Gaiatos when the Aluado misses in a final duel', () => {
    // 5 players: Ana(C), Beto(C), Caio(C), Duda(G), Eva(A)
    const round1 = startMatchInRound(
      ['Ana', 'Beto', 'Caio', 'Duda', 'Eva'],
      [0.0, 0.0, 0.99, 0.99, 0.99, 0.99],
    );
    let match = eliminatePlayer(round1, 'player-1', createSequenceRandomSource([0.0]));
    match = eliminatePlayer(match, 'player-2', createSequenceRandomSource([0.0]));
    match = eliminatePlayer(match, 'player-3', createSequenceRandomSource([0.0]));
    const finished = submitAluadoGuess(match, 'Chá', createSequenceRandomSource([0.0]));

    expect(finished.phase).toBe('finished');
    if (finished.phase !== 'finished') throw new Error('Expected finished phase');
    expect(finished.winner).toBe('gaiato');
    expect(finished.winReason).toBe('final_duel_guess_wrong');
    expect(calculateMatchPoints(finished)).toEqual([
      { playerId: 'player-1', playerName: 'Ana', pointsEarned: 0 },
      { playerId: 'player-2', playerName: 'Beto', pointsEarned: 0 },
      { playerId: 'player-3', playerName: 'Caio', pointsEarned: 0 },
      { playerId: 'player-4', playerName: 'Duda', pointsEarned: 10 },
      { playerId: 'player-5', playerName: 'Eva', pointsEarned: 0 },
    ]);
  });

  it('rejects calculating points for an unfinished match', () => {
    const round1 = startMatchInRound(
      ['Ana', 'Beto', 'Caio'],
      [0.0, 0.0, 0.99, 0.99],
    );
    expect(() => calculateMatchPoints(round1)).toThrow(
      'Can only calculate points for a finished match.',
    );
  });
});

describe('applyMatchToScoreboard', () => {
  it('accumulates points across matches and sorts descending with alphabetical tie-breaker', () => {
    // Match 1: Ana(C), Beto(C), Caio(G) -> Caio wins (+10)
    const match1Round1 = startMatchInRound(
      ['Ana', 'Beto', 'Caio'],
      [0.0, 0.0, 0.99, 0.99],
    );
    const match1Finished = eliminatePlayer(
      match1Round1,
      'player-1',
      createSequenceRandomSource([0.0]),
    );
    const afterMatch1 = applyMatchToScoreboard([], match1Finished);
    expect(afterMatch1).toEqual([
      { name: 'Caio', points: 10 },
      { name: 'Ana', points: 0 },
      { name: 'Beto', points: 0 },
    ]);

    // Match 2: same players, Civis win (+2 to Ana and Beto)
    const match2Round1 = startMatchInRound(
      ['Ana', 'Beto', 'Caio'],
      [0.0, 0.0, 0.99, 0.99],
    );
    const match2Finished = eliminatePlayer(
      match2Round1,
      'player-3',
      createSequenceRandomSource([0.0]),
    );
    const afterMatch2 = applyMatchToScoreboard(afterMatch1, match2Finished);
    expect(afterMatch2).toEqual([
      { name: 'Caio', points: 10 },
      { name: 'Ana', points: 2 },
      { name: 'Beto', points: 2 },
    ]);
  });

  it('preserves scores of remaining players, removes departed players, and starts new players at 0 between matches', () => {
    const currentScoreboard = [
      { name: 'Caio', points: 10 },
      { name: 'Ana', points: 4 },
      { name: 'Beto', points: 2 },
    ];

    // Match 2: Beto removed, Ana kept (case-insensitively), Caio kept, Duda added
    // Roles: ana(C), Caio(C), Duda(G) -> eliminate Duda -> Civis win (+2 ana, +2 Caio, +0 Duda)
    const match2Round1 = startMatchInRound(
      ['ana', 'Caio', 'Duda'],
      [0.0, 0.0, 0.99, 0.99],
    );
    const match2Finished = eliminatePlayer(
      match2Round1,
      'player-3',
      createSequenceRandomSource([0.0]),
    );

    const updated = applyMatchToScoreboard(currentScoreboard, match2Finished);

    expect(updated).toEqual([
      { name: 'Caio', points: 12 },
      { name: 'ana', points: 6 },
      { name: 'Duda', points: 0 },
    ]);
  });
});

import { createSequenceRandomSource } from '../boundaries/randomSource';
import { DEFAULT_WORD_PAIRS } from './defaultWordPairs';
import {
  eliminatePlayer,
  hideAndAdvanceReveal,
  isAluadoGuessCorrect,
  recordRoundTie,
  revealCurrentPlayerWord,
  startMatch,
  submitAluadoGuess,
  suggestedRoleDistribution,
  validatePlayerNames,
  validateRoleDistribution,
} from './engine';
import type { MatchState, WordPair } from './types';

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

describe('suggestedRoleDistribution and validateRoleDistribution', () => {
  it('returns the balanced suggestion for every supported player count from 3 to 16', () => {
    const expected: Record<number, { civils: number; desenrolados: number; aluados: number }> = {
      3: { civils: 2, desenrolados: 1, aluados: 0 },
      4: { civils: 3, desenrolados: 1, aluados: 0 },
      5: { civils: 3, desenrolados: 1, aluados: 1 },
      6: { civils: 4, desenrolados: 1, aluados: 1 },
      7: { civils: 4, desenrolados: 2, aluados: 1 },
      8: { civils: 5, desenrolados: 2, aluados: 1 },
      9: { civils: 5, desenrolados: 2, aluados: 2 },
      10: { civils: 6, desenrolados: 2, aluados: 2 },
      11: { civils: 7, desenrolados: 2, aluados: 2 },
      12: { civils: 7, desenrolados: 3, aluados: 2 },
      13: { civils: 8, desenrolados: 3, aluados: 2 },
      14: { civils: 9, desenrolados: 3, aluados: 2 },
      15: { civils: 9, desenrolados: 3, aluados: 3 },
      16: { civils: 10, desenrolados: 3, aluados: 3 },
    };

    for (let count = 3; count <= 16; count += 1) {
      expect(suggestedRoleDistribution(count)).toEqual(expected[count]);
    }
  });

  it('allows manual configurations with only Desenrolados or only Aluados when balanced', () => {
    expect(validateRoleDistribution(3, { desenrolados: 0, aluados: 1 })).toEqual({
      valid: true,
      distribution: { civils: 2, desenrolados: 0, aluados: 1 },
    });
    expect(validateRoleDistribution(5, { desenrolados: 2, aluados: 0 })).toEqual({
      valid: true,
      distribution: { civils: 3, desenrolados: 2, aluados: 0 },
    });
    expect(validateRoleDistribution(5, { desenrolados: 0, aluados: 2 })).toEqual({
      valid: true,
      distribution: { civils: 3, desenrolados: 0, aluados: 2 },
    });
  });

  it('rejects unbalanced or invalid manual configurations', () => {
    expect(validateRoleDistribution(5, { desenrolados: 0, aluados: 0 })).toEqual({
      valid: false,
      error: 'no_opponents',
    });
    expect(validateRoleDistribution(4, { desenrolados: -1, aluados: 2 })).toEqual({
      valid: false,
      error: 'negative_count',
    });
    expect(validateRoleDistribution(4, { desenrolados: 1, aluados: 1 })).toEqual({
      valid: false,
      error: 'civils_must_outnumber_opponents',
    });
    expect(validateRoleDistribution(3, { desenrolados: 1, aluados: 1 })).toEqual({
      valid: false,
      error: 'too_few_civils',
    });
  });
});

describe('startMatch and secret word reveal flow', () => {
  const samplePairs: readonly WordPair[] = [
    { id: 'pair-1', words: ['Café', 'Chá'] },
    { id: 'pair-2', words: ['Praia', 'Piscina'] },
  ];

  it('draws a word pair, assigns sides randomly, distributes roles, and starts hidden reveal', () => {
    // 0.7 -> pair index 1 ('Praia', 'Piscina'); 0.8 -> swap sides (civil='Piscina', desenrolado='Praia')
    const random = createSequenceRandomSource([0.7, 0.8, 0.2, 0.6, 0.1]);

    const match = startMatch({
      playerNames: ['Ana', 'Beto', 'Caio', 'Duda'],
      wordPairs: samplePairs,
      random,
    });

    expect(match.phase).toBe('reveal');
    expect(match.wordPairId).toBe('pair-2');
    expect(match.civilWord).toBe('Piscina');
    expect(match.desenroladoWord).toBe('Praia');
    expect(match.revealIndex).toBe(0);
    expect(match.isWordVisible).toBe(false);
    expect(match.players).toHaveLength(4);

    const civils = match.players.filter((p) => p.role === 'civil');
    const desenrolados = match.players.filter((p) => p.role === 'desenrolado');
    expect(civils).toHaveLength(3);
    expect(desenrolados).toHaveLength(1);
    expect(civils.every((p) => p.word === 'Piscina')).toBe(true);
    expect(desenrolados.every((p) => p.word === 'Praia')).toBe(true);
  });

  it('reveals and hides each player word in order, then starts round 1 with a random starter', () => {
    const random = createSequenceRandomSource([0.0, 0.0, 0.5, 0.5, 0.5]);
    let match: MatchState = startMatch({
      playerNames: ['Ana', 'Beto', 'Caio'],
      wordPairs: samplePairs,
      random,
    });

    for (let i = 0; i < 3; i += 1) {
      expect(match.phase).toBe('reveal');
      if (match.phase !== 'reveal') throw new Error('Expected reveal phase');
      expect(match.revealIndex).toBe(i);
      expect(match.isWordVisible).toBe(false);

      match = revealCurrentPlayerWord(match);
      if (match.phase !== 'reveal') throw new Error('Expected reveal phase');
      expect(match.isWordVisible).toBe(true);

      match = hideAndAdvanceReveal(match, createSequenceRandomSource([0.5]));
    }

    expect(match.phase).toBe('round');
    if (match.phase !== 'round') throw new Error('Expected round phase');
    expect(match.roundNumber).toBe(1);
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

  it('assigns no word to Aluados and omits desenroladoWord when there are 0 Desenrolados', () => {
    const matchWithAllThree = startMatch({
      playerNames: ['Ana', 'Beto', 'Caio', 'Duda', 'Eva'],
      wordPairs: samplePairs,
      random: createSequenceRandomSource([0.0, 0.0, 0.99, 0.99, 0.99, 0.99]),
    });

    const aluados = matchWithAllThree.players.filter((p) => p.role === 'aluado');
    const desenrolados = matchWithAllThree.players.filter((p) => p.role === 'desenrolado');
    const civils = matchWithAllThree.players.filter((p) => p.role === 'civil');
    expect(civils).toHaveLength(3);
    expect(desenrolados).toHaveLength(1);
    expect(aluados).toHaveLength(1);
    expect(aluados[0].word).toBeNull();
    expect(matchWithAllThree.desenroladoWord).toBe('Chá');

    const matchOnlyAluado = startMatch({
      playerNames: ['Ana', 'Beto', 'Caio', 'Duda'],
      roleCounts: { desenrolados: 0, aluados: 1 },
      wordPairs: [{ id: 'pair-1', words: ['Café', 'Chá'] }],
      random: createSequenceRandomSource([0.0, 0.8, 0.99, 0.99, 0.99]),
    });

    expect(matchOnlyAluado.civilWord).toBe('Chá');
    expect(matchOnlyAluado.desenroladoWord).toBeNull();
    expect(matchOnlyAluado.players.filter((p) => p.role === 'desenrolado')).toHaveLength(0);
    expect(matchOnlyAluado.players.filter((p) => p.role === 'aluado')).toHaveLength(1);
    expect(matchOnlyAluado.players.find((p) => p.role === 'aluado')?.word).toBeNull();
  });

  it('never picks an Aluado to start Round 1, but allows an Aluado to start Round 2+', () => {
    // 5 players: 3 Civis, 1 Desenrolado, 1 Aluado. With 0.99 shuffle, Aluado stays at index 4 ('Eva').
    const baseMatch = startMatch({
      playerNames: ['Ana', 'Beto', 'Caio', 'Duda', 'Eva'],
      wordPairs: samplePairs,
      random: createSequenceRandomSource([0.0, 0.0, 0.99, 0.99, 0.99, 0.99]),
    });

    let beforeLastHide: MatchState = baseMatch;
    for (let i = 0; i < 4; i += 1) {
      beforeLastHide = revealCurrentPlayerWord(beforeLastHide);
      beforeLastHide = hideAndAdvanceReveal(beforeLastHide, createSequenceRandomSource([0.0]));
    }
    beforeLastHide = revealCurrentPlayerWord(beforeLastHide);

    const aluadoId = baseMatch.players.find((p) => p.role === 'aluado')!.id;

    // Test every possible random bucket for Round 1 starter -> must never be Aluado
    for (const r of [0.0, 0.25, 0.5, 0.75, 0.99]) {
      const round1 = hideAndAdvanceReveal(beforeLastHide, createSequenceRandomSource([r]));
      expect(round1.phase).toBe('round');
      if (round1.phase !== 'round') throw new Error('Expected round phase');
      expect(round1.roundNumber).toBe(1);
      expect(round1.startingPlayerId).not.toBe(aluadoId);
    }

    // Eliminate a Civil so Round 2 begins -> Aluado is at the last alive slot, 0.99 must pick Aluado
    const round1 = hideAndAdvanceReveal(beforeLastHide, createSequenceRandomSource([0.0]));
    const firstCivil = round1.players.find((p) => p.role === 'civil')!;
    const round2 = eliminatePlayer(round1, firstCivil.id, createSequenceRandomSource([0.99]));

    expect(round2.phase).toBe('round');
    if (round2.phase !== 'round') throw new Error('Expected round phase');
    expect(round2.roundNumber).toBe(2);
    expect(round2.startingPlayerId).toBe(aluadoId);
  });

  it('includes Aluado in the Round 1 starter draw when allowAluadoFirstRoundStart is true', () => {
    // 5 players: 3 Civis, 1 Desenrolado, 1 Aluado. With 0.99 shuffle, Aluado stays at index 4 ('Eva').
    const baseMatch = startMatch({
      playerNames: ['Ana', 'Beto', 'Caio', 'Duda', 'Eva'],
      allowAluadoFirstRoundStart: true,
      wordPairs: samplePairs,
      random: createSequenceRandomSource([0.0, 0.0, 0.99, 0.99, 0.99, 0.99]),
    });

    let beforeLastHide: MatchState = baseMatch;
    for (let i = 0; i < 4; i += 1) {
      beforeLastHide = revealCurrentPlayerWord(beforeLastHide);
      beforeLastHide = hideAndAdvanceReveal(
        beforeLastHide,
        createSequenceRandomSource([0.0]),
      );
    }
    beforeLastHide = revealCurrentPlayerWord(beforeLastHide);

    const aluadoId = baseMatch.players.find((p) => p.role === 'aluado')!.id;

    // 0.99 * 5 = 4 -> index 4 ('Eva', the Aluado)
    const round1WithAluado = hideAndAdvanceReveal(
      beforeLastHide,
      createSequenceRandomSource([0.99]),
    );
    expect(round1WithAluado.phase).toBe('round');
    if (round1WithAluado.phase !== 'round') {
      throw new Error('Expected round phase');
    }
    expect(round1WithAluado.roundNumber).toBe(1);
    expect(round1WithAluado.startingPlayerId).toBe(aluadoId);
  });
});

describe('isAluadoGuessCorrect', () => {
  it('matches ignoring case, accents, punctuation, hyphens, and extra spaces', () => {
    expect(isAluadoGuessCorrect('cafe', 'Café')).toBe(true);
    expect(isAluadoGuessCorrect('  CAFÉ!!  ', 'Café')).toBe(true);
    expect(isAluadoGuessCorrect('onibus', 'Ônibus')).toBe(true);
    expect(isAluadoGuessCorrect('acai.', 'Açaí')).toBe(true);
    expect(isAluadoGuessCorrect('  pao   de   queijo? ', 'Pão de Queijo')).toBe(true);
    expect(isAluadoGuessCorrect('cachorro quente', 'Cachorro-quente')).toBe(true);
    expect(isAluadoGuessCorrect('Micro ondas', 'Micro-ondas')).toBe(true);
  });

  it('rejects letter differences, empty guesses, and similar short pairs like Pato vs Gato', () => {
    expect(isAluadoGuessCorrect('Pato', 'Gato')).toBe(false);
    expect(isAluadoGuessCorrect('Gato', 'Pato')).toBe(false);
    expect(isAluadoGuessCorrect('Cafés', 'Café')).toBe(false);
    expect(isAluadoGuessCorrect('   ', 'Café')).toBe(false);
    expect(isAluadoGuessCorrect('!!!', 'Café')).toBe(false);
  });
});

function startMatchInRound(
  playerNames: readonly string[],
  randomValues: number[],
  roleCounts?: { desenrolados: number; aluados: number },
  wordPairs: readonly WordPair[] = [{ id: 'pair-1', words: ['Café', 'Chá'] }],
) {
  const random = createSequenceRandomSource(randomValues);
    let match: ReturnType<typeof startMatch> | ReturnType<typeof hideAndAdvanceReveal> =
      startMatch({ playerNames, roleCounts, wordPairs, random });
    for (let i = 0; i < playerNames.length; i += 1) {
      match = revealCurrentPlayerWord(match);
      match = hideAndAdvanceReveal(match, createSequenceRandomSource([0]));
    }
    if (match.phase !== 'round') {
      throw new Error('Expected round phase after reveal.');
    }
    return match;
}

describe('eliminatePlayer and win conditions', () => {
  it('ends the match with Civis winning when the last Desenrolado is eliminated', () => {
    const match = startMatchInRound(['Ana', 'Beto', 'Caio', 'Duda'], [0.0, 0.0, 0.99, 0.99, 0.99]);
    const desenrolado = match.players.find((p) => p.role === 'desenrolado')!;

    const finished = eliminatePlayer(match, desenrolado.id, createSequenceRandomSource([0]));

    expect(finished.phase).toBe('finished');
    if (finished.phase !== 'finished') throw new Error('Expected finished phase');
    expect(finished.winner).toBe('civil');
    expect(finished.winReason).toBe('all_desenrolados_eliminated');
    expect(finished.lastEliminatedPlayer?.id).toBe(desenrolado.id);
    expect(finished.lastEliminatedPlayer?.role).toBe('desenrolado');
    expect(finished.players.find((p) => p.id === desenrolado.id)?.alive).toBe(false);
  });

  it('advances to the next round and picks a new alive starter when neither group has won yet', () => {
    // 4 players -> 3 civils, 1 desenrolado. Eliminating 1 civil leaves 2 civils and 1 desenrolado -> continues!
    const match = startMatchInRound(['Ana', 'Beto', 'Caio', 'Duda'], [0.0, 0.0, 0.99, 0.99, 0.99]);
    const firstCivil = match.players.find((p) => p.role === 'civil')!;

    const nextRound = eliminatePlayer(match, firstCivil.id, createSequenceRandomSource([0.99]));

    expect(nextRound.phase).toBe('round');
    if (nextRound.phase !== 'round') throw new Error('Expected round phase');
    expect(nextRound.roundNumber).toBe(2);
    expect(nextRound.lastEliminatedPlayer?.id).toBe(firstCivil.id);
    expect(nextRound.lastEliminatedPlayer?.role).toBe('civil');

    const aliveIds = nextRound.players.filter((p) => p.alive).map((p) => p.id);
    expect(aliveIds).not.toContain(firstCivil.id);
    expect(aliveIds).toContain(nextRound.startingPlayerId);
  });

  it('ends the match with Desenrolados winning when at most 1 Civil remains alive', () => {
    // 3 players -> 2 civils, 1 desenrolado. Eliminating 1 civil leaves 1 civil and 1 desenrolado -> Desenrolados win!
    const match = startMatchInRound(['Ana', 'Beto', 'Caio'], [0.0, 0.0, 0.99, 0.99]);
    const civil = match.players.find((p) => p.role === 'civil')!;

    const finished = eliminatePlayer(match, civil.id, createSequenceRandomSource([0]));

    expect(finished.phase).toBe('finished');
    if (finished.phase !== 'finished') throw new Error('Expected finished phase');
    expect(finished.winner).toBe('desenrolado');
    expect(finished.winReason).toBe('civils_outnumbered');
    expect(finished.lastEliminatedPlayer?.id).toBe(civil.id);
    expect(finished.lastEliminatedPlayer?.role).toBe('civil');
  });

  it('rejects eliminating an already eliminated or unknown player', () => {
    const match = startMatchInRound(['Ana', 'Beto', 'Caio', 'Duda'], [0.0, 0.0, 0.99, 0.99, 0.99]);
    const civil = match.players.find((p) => p.role === 'civil')!;
    const afterElim = eliminatePlayer(match, civil.id, createSequenceRandomSource([0]));

    expect(() => eliminatePlayer(afterElim, civil.id)).toThrow();
    expect(() => eliminatePlayer(afterElim, 'unknown-id')).toThrow();
  });
});

describe('three separate groups (ADR 0002) and Palpite do Aluado', () => {
  function startFivePlayerMatchInRound(roleCounts?: { desenrolados: number; aluados: number }) {
    // 0.99 keeps roles in original order: [civil..., desenrolado..., aluado...]
    return startMatchInRound(
      ['Ana', 'Beto', 'Caio', 'Duda', 'Eva'],
      [0.0, 0.0, 0.99, 0.99, 0.99, 0.99],
      roleCounts,
    );
  }

  it('opens Palpite do Aluado when an Aluado is eliminated and wins immediately on correct guess', () => {
    const match = startFivePlayerMatchInRound();
    const aluado = match.players.find((p) => p.role === 'aluado')!;

    const awaitingGuess = eliminatePlayer(match, aluado.id, createSequenceRandomSource([0.0]));
    expect(awaitingGuess.phase).toBe('aluado_guess');
    if (awaitingGuess.phase !== 'aluado_guess') throw new Error('Expected aluado_guess phase');
    expect(awaitingGuess.pendingAluadoGuess).toEqual({
      playerId: aluado.id,
      reason: 'eliminated',
    });

    const finished = submitAluadoGuess(awaitingGuess, '  cafe! ', createSequenceRandomSource([0.0]));
    expect(finished.phase).toBe('finished');
    if (finished.phase !== 'finished') throw new Error('Expected finished phase');
    expect(finished.winner).toBe('aluado');
    expect(finished.winReason).toBe('aluado_guess_correct');
    expect(finished.lastAluadoGuess).toEqual({
      playerId: aluado.id,
      playerName: aluado.name,
      guess: 'cafe!',
      correct: true,
      reason: 'eliminated',
    });
  });

  it('continues the match when an eliminated Aluado misses and a Desenrolado is still alive', () => {
    const match = startFivePlayerMatchInRound();
    const aluado = match.players.find((p) => p.role === 'aluado')!;

    const awaitingGuess = eliminatePlayer(match, aluado.id, createSequenceRandomSource([0.0]));
    const nextRound = submitAluadoGuess(awaitingGuess, 'Chá', createSequenceRandomSource([0.0]));

    expect(nextRound.phase).toBe('round');
    if (nextRound.phase !== 'round') throw new Error('Expected round phase');
    expect(nextRound.roundNumber).toBe(2);
    expect(nextRound.lastAluadoGuess?.correct).toBe(false);
    expect(nextRound.players.find((p) => p.id === aluado.id)?.alive).toBe(false);
  });

  it('ends with Civis winning when the last Aluado is eliminated and misses the guess', () => {
    const match = startFivePlayerMatchInRound();
    const desenrolado = match.players.find((p) => p.role === 'desenrolado')!;
    const aluado = match.players.find((p) => p.role === 'aluado')!;

    const round2 = eliminatePlayer(match, desenrolado.id, createSequenceRandomSource([0.0]));
    expect(round2.phase).toBe('round');

    const awaitingGuess = eliminatePlayer(round2, aluado.id, createSequenceRandomSource([0.0]));
    expect(awaitingGuess.phase).toBe('aluado_guess');

    const finished = submitAluadoGuess(awaitingGuess, 'Suco', createSequenceRandomSource([0.0]));
    expect(finished.phase).toBe('finished');
    if (finished.phase !== 'finished') throw new Error('Expected finished phase');
    expect(finished.winner).toBe('civil');
    expect(finished.winReason).toBe('all_desenrolados_and_aluados_eliminated');
  });

  it('continues when 1 Civil + 1 Desenrolado + 1 Aluado remain, and triggers final duel when the last Civil is eliminated', () => {
    // 5 players: Ana(C), Beto(C), Caio(C), Duda(D), Eva(A)
    const round1 = startFivePlayerMatchInRound();

    // Eliminate Ana(C) -> 2C, 1D, 1A -> continues
    const round2 = eliminatePlayer(round1, 'player-1', createSequenceRandomSource([0.0]));
    expect(round2.phase).toBe('round');

    // Eliminate Beto(C) -> 1C, 1D, 1A -> MUST CONTINUE (ADR 0002)
    const round3 = eliminatePlayer(round2, 'player-2', createSequenceRandomSource([0.0]));
    expect(round3.phase).toBe('round');
    if (round3.phase !== 'round') throw new Error('Expected round phase');
    expect(round3.roundNumber).toBe(3);

    // Eliminate Caio(C) -> 0C, 1D, 1A -> Final duel Palpite do Aluado!
    const finalDuel = eliminatePlayer(round3, 'player-3', createSequenceRandomSource([0.0]));
    expect(finalDuel.phase).toBe('aluado_guess');
    if (finalDuel.phase !== 'aluado_guess') throw new Error('Expected aluado_guess phase');
    expect(finalDuel.pendingAluadoGuess).toEqual({
      playerId: 'player-5',
      reason: 'final_duel',
    });

    // If Aluado guesses right -> Aluados win
    const aluadoWins = submitAluadoGuess(finalDuel, 'Café', createSequenceRandomSource([0.0]));
    expect(aluadoWins.phase).toBe('finished');
    if (aluadoWins.phase !== 'finished') throw new Error('Expected finished phase');
    expect(aluadoWins.winner).toBe('aluado');
    expect(aluadoWins.winReason).toBe('aluado_guess_correct');

    // If Aluado guesses wrong -> Desenrolados win
    const desenroladoWins = submitAluadoGuess(finalDuel, 'Chá', createSequenceRandomSource([0.0]));
    expect(desenroladoWins.phase).toBe('finished');
    if (desenroladoWins.phase !== 'finished') throw new Error('Expected finished phase');
    expect(desenroladoWins.winner).toBe('desenrolado');
    expect(desenroladoWins.winReason).toBe('final_duel_guess_wrong');
  });

  it('ends with Aluados winning by survival when 0 Desenrolados and at most 1 Civil remain', () => {
    // 5 players: Ana(C), Beto(C), Caio(C), Duda(D), Eva(A)
    const round1 = startFivePlayerMatchInRound();

    // Eliminate Duda(D) -> 3C, 0D, 1A
    const round2 = eliminatePlayer(round1, 'player-4', createSequenceRandomSource([0.0]));
    // Eliminate Ana(C) -> 2C, 0D, 1A
    const round3 = eliminatePlayer(round2, 'player-1', createSequenceRandomSource([0.0]));
    // Eliminate Beto(C) -> 1C, 0D, 1A -> Aluados win by survival!
    const finished = eliminatePlayer(round3, 'player-2', createSequenceRandomSource([0.0]));

    expect(finished.phase).toBe('finished');
    if (finished.phase !== 'finished') throw new Error('Expected finished phase');
    expect(finished.winner).toBe('aluado');
    expect(finished.winReason).toBe('civils_outnumbered');
  });

  it('continues when 0 Civis remain but 3+ players are alive (2 Desenrolados + 1 Aluado)', () => {
    // 7 players: 4 Civis, 2 Desenrolados, 1 Aluado
    let match: MatchState = startMatchInRound(
      ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'],
      [0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99],
    );

    // Eliminate all 4 Civis one by one
    match = eliminatePlayer(match, 'player-1', createSequenceRandomSource([0.0]));
    match = eliminatePlayer(match, 'player-2', createSequenceRandomSource([0.0]));
    match = eliminatePlayer(match, 'player-3', createSequenceRandomSource([0.0]));
    match = eliminatePlayer(match, 'player-4', createSequenceRandomSource([0.0]));

    // 0 Civis, 2 Desenrolados, 1 Aluado -> still 3 people voting, match continues!
    expect(match.phase).toBe('round');
  });

  it('handles successive round ties without eliminating anyone and draws a new starter each round', () => {
    // 5 players: Ana(C), Beto(C), Caio(C), Duda(D), Eva(A)
    const round1 = startFivePlayerMatchInRound();
    expect(round1.roundNumber).toBe(1);
    expect(round1.lastRoundWasTie).toBe(false);

    // Tie in Round 1 -> Round 2, starter index 4 ('Eva', the Aluado, is eligible from round 2+)
    const round2 = recordRoundTie(round1, createSequenceRandomSource([0.99]));
    expect(round2.phase).toBe('round');
    expect(round2.roundNumber).toBe(2);
    expect(round2.players.every((player) => player.alive)).toBe(true);
    expect(round2.startingPlayerId).toBe('player-5');
    expect(round2.lastRoundWasTie).toBe(true);
    expect(round2.lastEliminatedPlayer).toBeNull();
    expect(round2.lastAluadoGuess).toBeNull();

    // Consecutive tie in Round 2 -> Round 3, starter index 1 ('Beto')
    const round3 = recordRoundTie(round2, createSequenceRandomSource([0.25]));
    expect(round3.phase).toBe('round');
    expect(round3.roundNumber).toBe(3);
    expect(round3.players.every((player) => player.alive)).toBe(true);
    expect(round3.startingPlayerId).toBe('player-2');
    expect(round3.lastRoundWasTie).toBe(true);

    // Next elimination clears lastRoundWasTie
    const round4 = eliminatePlayer(
      round3,
      'player-1',
      createSequenceRandomSource([0.0]),
    );
    expect(round4.phase).toBe('round');
    if (round4.phase !== 'round') throw new Error('Expected round phase');
    expect(round4.roundNumber).toBe(4);
    expect(round4.lastRoundWasTie).toBe(false);
    expect(round4.lastEliminatedPlayer?.id).toBe('player-1');
  });

  it('clears previous elimination banner when a subsequent round ends in a tie', () => {
    const round1 = startFivePlayerMatchInRound();
    const round2 = eliminatePlayer(
      round1,
      'player-1',
      createSequenceRandomSource([0.0]),
    );
    expect(round2.lastEliminatedPlayer?.id).toBe('player-1');

    const round3 = recordRoundTie(round2, createSequenceRandomSource([0.0]));
    expect(round3.lastRoundWasTie).toBe(true);
    expect(round3.lastEliminatedPlayer).toBeNull();
    expect(round3.players.filter((player) => player.alive)).toHaveLength(4);
  });

  it('rejects recording a round tie outside the round phase', () => {
    const revealMatch = startMatch({
      playerNames: ['Ana', 'Beto', 'Caio'],
      wordPairs: [{ id: 'p1', words: ['Café', 'Chá'] }],
      random: createSequenceRandomSource([0.0, 0.0, 0.99, 0.99]),
    });

    expect(() => recordRoundTie(revealMatch)).toThrow(
      'Can only record a tie during an active round.',
    );
  });
});

import {
  defaultRandomSource,
  pickRandomIndex,
  shuffleItems,
  type RandomSource,
} from '../boundaries/randomSource';
import { DEFAULT_WORD_PAIRS } from './defaultWordPairs';
import { normalizePlayerKey, normalizeWord } from './normalizeWord';
import type {
  AluadoGuessMatchState,
  AluadoGuessRecord,
  Group,
  FinishedMatchState,
  MatchPlayer,
  MatchState,
  PlayerNamesValidationResult,
  RevealMatchState,
  Role,
  RoleCounts,
  RoleDistribution,
  RoleDistributionValidationResult,
  RoundMatchState,
  WinReason,
  WordPair,
} from './types';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 16;

export interface StartMatchOptions {
  readonly playerNames: readonly string[];
  readonly roleCounts?: RoleCounts;
  readonly allowAluadoFirstRoundStart?: boolean;
  readonly wordPairs?: readonly WordPair[];
  readonly random?: RandomSource;
}

export function validatePlayerNames(
  rawNames: readonly string[],
): PlayerNamesValidationResult {
  if (rawNames.length < MIN_PLAYERS) {
    return { valid: false, error: 'too_few_players' };
  }
  if (rawNames.length > MAX_PLAYERS) {
    return { valid: false, error: 'too_many_players' };
  }

  const normalizedNames: string[] = [];
  const seen = new Set<string>();

  for (const rawName of rawNames) {
    const trimmed = rawName.trim();
    if (trimmed.length === 0) {
      return { valid: false, error: 'empty_name' };
    }
    const key = normalizePlayerKey(trimmed);
    if (seen.has(key)) {
      return { valid: false, error: 'duplicate_name' };
    }
    seen.add(key);
    normalizedNames.push(trimmed);
  }

  return { valid: true, normalizedNames };
}

export function suggestedRoleDistribution(playerCount: number): RoleDistribution {
  let desenrolados: number;
  let aluados: number;

  if (playerCount <= 4) {
    desenrolados = 1;
    aluados = 0;
  } else if (playerCount <= 6) {
    desenrolados = 1;
    aluados = 1;
  } else if (playerCount <= 8) {
    desenrolados = 2;
    aluados = 1;
  } else if (playerCount <= 11) {
    desenrolados = 2;
    aluados = 2;
  } else if (playerCount <= 14) {
    desenrolados = 3;
    aluados = 2;
  } else {
    desenrolados = 3;
    aluados = 3;
  }

  return {
    civils: playerCount - desenrolados - aluados,
    desenrolados,
    aluados,
  };
}

export function validateRoleDistribution(
  playerCount: number,
  counts: RoleCounts,
): RoleDistributionValidationResult {
  const { desenrolados, aluados } = counts;
  if (
    !Number.isInteger(desenrolados) ||
    !Number.isInteger(aluados) ||
    desenrolados < 0 ||
    aluados < 0
  ) {
    return { valid: false, error: 'negative_count' };
  }

  const opponents = desenrolados + aluados;
  if (opponents < 1) {
    return { valid: false, error: 'no_opponents' };
  }

  const civils = playerCount - opponents;
  if (civils < 2) {
    return { valid: false, error: 'too_few_civils' };
  }

  if (civils <= opponents) {
    return { valid: false, error: 'civils_must_outnumber_opponents' };
  }

  return {
    valid: true,
    distribution: { civils, desenrolados, aluados },
  };
}

export function isAluadoGuessCorrect(guess: string, civilWord: string): boolean {
  const normalizedGuess = normalizeWord(guess);
  if (normalizedGuess.length === 0) {
    return false;
  }
  return normalizedGuess === normalizeWord(civilWord);
}

export function startMatch({
  playerNames,
  roleCounts,
  allowAluadoFirstRoundStart = false,
  wordPairs = DEFAULT_WORD_PAIRS,
  random = defaultRandomSource,
}: StartMatchOptions): RevealMatchState {
  const validation = validatePlayerNames(playerNames);
  if (!validation.valid) {
    throw new Error(`Invalid player names: ${validation.error}`);
  }
  if (wordPairs.length === 0) {
    throw new Error('At least one word pair is required to start a match.');
  }

  const playerCount = validation.normalizedNames.length;
  const requestedCounts = roleCounts ?? suggestedRoleDistribution(playerCount);
  const distributionValidation = validateRoleDistribution(
    playerCount,
    requestedCounts,
  );
  if (!distributionValidation.valid) {
    throw new Error(`Invalid role distribution: ${distributionValidation.error}`);
  }
  const { civils, desenrolados, aluados } = distributionValidation.distribution;

  const pair = wordPairs[pickRandomIndex(wordPairs.length, random)];
  const swapSides = random.next() >= 0.5;
  const civilWord = swapSides ? pair.words[1] : pair.words[0];
  const desenroladoWord =
    desenrolados > 0 ? (swapSides ? pair.words[0] : pair.words[1]) : null;

  const roles: Role[] = [
    ...Array<Role>(civils).fill('civil'),
    ...Array<Role>(desenrolados).fill('desenrolado'),
    ...Array<Role>(aluados).fill('aluado'),
  ];
  const shuffledRoles = shuffleItems(roles, random);

  const players: MatchPlayer[] = validation.normalizedNames.map((name, index) => {
    const role = shuffledRoles[index];
    return {
      id: `player-${index + 1}`,
      name,
      role,
      word: role === 'civil' ? civilWord : role === 'desenrolado' ? desenroladoWord : null,
      alive: true,
    };
  });

  return {
    phase: 'reveal',
    players,
    wordPairId: pair.id,
    civilWord,
    desenroladoWord,
    allowAluadoFirstRoundStart,
    revealIndex: 0,
    isWordVisible: false,
    lastEliminatedPlayer: null,
    lastRoundWasTie: false,
    lastAluadoGuess: null,
  };
}

export function revealCurrentPlayerWord(match: MatchState): MatchState {
  if (match.phase !== 'reveal') {
    return match;
  }
  return {
    ...match,
    isWordVisible: true,
  };
}

export function hideAndAdvanceReveal(
  match: MatchState,
  random: RandomSource = defaultRandomSource,
): MatchState {
  if (match.phase !== 'reveal') {
    return match;
  }

  const nextIndex = match.revealIndex + 1;
  if (nextIndex < match.players.length) {
    return {
      ...match,
      revealIndex: nextIndex,
      isWordVisible: false,
    };
  }

  const eligibleStarters = match.allowAluadoFirstRoundStart
    ? match.players
    : match.players.filter((player) => player.role !== 'aluado');
  const starter =
    eligibleStarters[pickRandomIndex(eligibleStarters.length, random)];
  return {
    phase: 'round',
    players: match.players,
    wordPairId: match.wordPairId,
    civilWord: match.civilWord,
    desenroladoWord: match.desenroladoWord,
    allowAluadoFirstRoundStart: match.allowAluadoFirstRoundStart,
    lastEliminatedPlayer: match.lastEliminatedPlayer,
    lastRoundWasTie: match.lastRoundWasTie,
    lastAluadoGuess: match.lastAluadoGuess,
    roundNumber: 1,
    startingPlayerId: starter.id,
  };
}

function getCivilWinReason(players: readonly MatchPlayer[]): WinReason {
  const hadDesenrolados = players.some((player) => player.role === 'desenrolado');
  const hadAluados = players.some((player) => player.role === 'aluado');
  if (hadDesenrolados && hadAluados) {
    return 'all_desenrolados_and_aluados_eliminated';
  }
  if (hadAluados) {
    return 'all_aluados_eliminated';
  }
  return 'all_desenrolados_eliminated';
}

function finishMatch(
  match: RoundMatchState | AluadoGuessMatchState,
  winner: Group,
  winReason: WinReason,
): FinishedMatchState {
  return {
    phase: 'finished',
    players: match.players,
    wordPairId: match.wordPairId,
    civilWord: match.civilWord,
    desenroladoWord: match.desenroladoWord,
    allowAluadoFirstRoundStart: match.allowAluadoFirstRoundStart,
    lastEliminatedPlayer: match.lastEliminatedPlayer,
    lastRoundWasTie: match.lastRoundWasTie,
    lastAluadoGuess: match.lastAluadoGuess,
    roundNumber: match.roundNumber,
    winner,
    winReason,
  };
}

function resolveAfterElimination(
  match: RoundMatchState | AluadoGuessMatchState,
  random: RandomSource,
): RoundMatchState | AluadoGuessMatchState | FinishedMatchState {
  const alivePlayers = match.players.filter((player) => player.alive);
  const aliveCivils = alivePlayers.filter((player) => player.role === 'civil');
  const aliveDesenrolados = alivePlayers.filter((player) => player.role === 'desenrolado');
  const aliveAluados = alivePlayers.filter((player) => player.role === 'aluado');

  if (aliveDesenrolados.length === 0 && aliveAluados.length === 0) {
    return finishMatch(match, 'civil', getCivilWinReason(match.players));
  }

  if (aliveAluados.length === 0 && aliveCivils.length <= 1) {
    return finishMatch(match, 'desenrolado', 'civils_outnumbered');
  }

  if (aliveDesenrolados.length === 0 && aliveCivils.length <= 1) {
    return finishMatch(match, 'aluado', 'civils_outnumbered');
  }

  if (
    aliveCivils.length === 0 &&
    aliveDesenrolados.length === 1 &&
    aliveAluados.length === 1
  ) {
    return {
      phase: 'aluado_guess',
      players: match.players,
      wordPairId: match.wordPairId,
      civilWord: match.civilWord,
      desenroladoWord: match.desenroladoWord,
      allowAluadoFirstRoundStart: match.allowAluadoFirstRoundStart,
      lastEliminatedPlayer: match.lastEliminatedPlayer,
      lastRoundWasTie: match.lastRoundWasTie,
      lastAluadoGuess: match.lastAluadoGuess,
      roundNumber: match.roundNumber,
      pendingAluadoGuess: {
        playerId: aliveAluados[0].id,
        reason: 'final_duel',
      },
    };
  }

  const nextStarter = alivePlayers[pickRandomIndex(alivePlayers.length, random)];
  return {
    phase: 'round',
    players: match.players,
    wordPairId: match.wordPairId,
    civilWord: match.civilWord,
    desenroladoWord: match.desenroladoWord,
    allowAluadoFirstRoundStart: match.allowAluadoFirstRoundStart,
    lastEliminatedPlayer: match.lastEliminatedPlayer,
    lastRoundWasTie: match.lastRoundWasTie,
    lastAluadoGuess: match.lastAluadoGuess,
    roundNumber: match.roundNumber + 1,
    startingPlayerId: nextStarter.id,
  };
}

export function eliminatePlayer(
  match: MatchState,
  playerId: string,
  random: RandomSource = defaultRandomSource,
): MatchState {
  if (match.phase !== 'round') {
    throw new Error('Can only eliminate a player during an active round.');
  }

  const target = match.players.find((player) => player.id === playerId);
  if (!target || !target.alive) {
    throw new Error(`Player "${playerId}" is not an alive player in this match.`);
  }

  const eliminatedPlayer: MatchPlayer = { ...target, alive: false };
  const updatedMatch: RoundMatchState = {
    ...match,
    players: match.players.map((player) =>
      player.id === playerId ? eliminatedPlayer : player,
    ),
    lastEliminatedPlayer: eliminatedPlayer,
    lastRoundWasTie: false,
    lastAluadoGuess: null,
  };

  if (eliminatedPlayer.role === 'aluado') {
    return {
      phase: 'aluado_guess',
      players: updatedMatch.players,
      wordPairId: updatedMatch.wordPairId,
      civilWord: updatedMatch.civilWord,
      desenroladoWord: updatedMatch.desenroladoWord,
      allowAluadoFirstRoundStart: updatedMatch.allowAluadoFirstRoundStart,
      lastEliminatedPlayer: updatedMatch.lastEliminatedPlayer,
      lastRoundWasTie: updatedMatch.lastRoundWasTie,
      lastAluadoGuess: updatedMatch.lastAluadoGuess,
      roundNumber: updatedMatch.roundNumber,
      pendingAluadoGuess: {
        playerId: eliminatedPlayer.id,
        reason: 'eliminated',
      },
    };
  }

  return resolveAfterElimination(updatedMatch, random);
}

export function recordRoundTie(
  match: MatchState,
  random: RandomSource = defaultRandomSource,
): RoundMatchState {
  if (match.phase !== 'round') {
    throw new Error('Can only record a tie during an active round.');
  }

  const alivePlayers = match.players.filter((player) => player.alive);
  const nextStarter = alivePlayers[pickRandomIndex(alivePlayers.length, random)];

  return {
    ...match,
    roundNumber: match.roundNumber + 1,
    startingPlayerId: nextStarter.id,
    lastEliminatedPlayer: null,
    lastRoundWasTie: true,
    lastAluadoGuess: null,
  };
}

export function submitAluadoGuess(
  match: MatchState,
  rawGuess: string,
  random: RandomSource = defaultRandomSource,
): MatchState {
  if (match.phase !== 'aluado_guess') {
    throw new Error('Cannot submit an Aluado guess outside the aluado_guess phase.');
  }

  const { playerId, reason } = match.pendingAluadoGuess;
  const guessingPlayer = match.players.find((player) => player.id === playerId);
  if (!guessingPlayer) {
    throw new Error(`Guessing player "${playerId}" was not found in this match.`);
  }

  const correct = isAluadoGuessCorrect(rawGuess, match.civilWord);
  const guessRecord: AluadoGuessRecord = {
    playerId: guessingPlayer.id,
    playerName: guessingPlayer.name,
    guess: rawGuess.trim(),
    correct,
    reason,
  };
  const updatedMatch: AluadoGuessMatchState = {
    ...match,
    lastAluadoGuess: guessRecord,
  };

  if (correct) {
    return finishMatch(updatedMatch, 'aluado', 'aluado_guess_correct');
  }

  if (reason === 'final_duel') {
    return finishMatch(updatedMatch, 'desenrolado', 'final_duel_guess_wrong');
  }

  return resolveAfterElimination(updatedMatch, random);
}

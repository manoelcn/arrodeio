import {
  defaultRandomSource,
  pickRandomIndex,
  shuffleItems,
  type RandomSource,
} from '../boundaries/randomSource';
import { DEFAULT_WORD_PAIRS } from './defaultWordPairs';
import type {
  AluadoGuessRecord,
  MatchPlayer,
  MatchState,
  PlayerNamesValidationResult,
  Role,
  RoleCounts,
  RoleDistribution,
  RoleDistributionValidationResult,
  WinReason,
  WordPair,
} from './types';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 16;

export interface StartMatchOptions {
  readonly playerNames: readonly string[];
  readonly roleCounts?: RoleCounts;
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
    const key = trimmed.toLocaleLowerCase('pt-BR');
    if (seen.has(key)) {
      return { valid: false, error: 'duplicate_name' };
    }
    seen.add(key);
    normalizedNames.push(trimmed);
  }

  return { valid: true, normalizedNames };
}

export function suggestedRoleDistribution(playerCount: number): RoleDistribution {
  let gaiatos: number;
  let aluados: number;

  if (playerCount <= 4) {
    gaiatos = 1;
    aluados = 0;
  } else if (playerCount <= 6) {
    gaiatos = 1;
    aluados = 1;
  } else if (playerCount <= 8) {
    gaiatos = 2;
    aluados = 1;
  } else if (playerCount <= 11) {
    gaiatos = 2;
    aluados = 2;
  } else if (playerCount <= 14) {
    gaiatos = 3;
    aluados = 2;
  } else {
    gaiatos = 3;
    aluados = 3;
  }

  return {
    civils: playerCount - gaiatos - aluados,
    gaiatos,
    aluados,
  };
}

export function validateRoleDistribution(
  playerCount: number,
  counts: RoleCounts,
): RoleDistributionValidationResult {
  const { gaiatos, aluados } = counts;
  if (
    !Number.isInteger(gaiatos) ||
    !Number.isInteger(aluados) ||
    gaiatos < 0 ||
    aluados < 0
  ) {
    return { valid: false, error: 'negative_count' };
  }

  const opponents = gaiatos + aluados;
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
    distribution: { civils, gaiatos, aluados },
  };
}

export function normalizeWordForGuess(text: string): string {
  return text
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isAluadoGuessCorrect(guess: string, civilWord: string): boolean {
  const normalizedGuess = normalizeWordForGuess(guess);
  if (normalizedGuess.length === 0) {
    return false;
  }
  return normalizedGuess === normalizeWordForGuess(civilWord);
}

export function startMatch({
  playerNames,
  roleCounts,
  wordPairs = DEFAULT_WORD_PAIRS,
  random = defaultRandomSource,
}: StartMatchOptions): MatchState {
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
  const { civils, gaiatos, aluados } = distributionValidation.distribution;

  const pair = wordPairs[pickRandomIndex(wordPairs.length, random)];
  const swapSides = random.next() >= 0.5;
  const civilWord = swapSides ? pair.words[1] : pair.words[0];
  const gaiatoWord =
    gaiatos > 0 ? (swapSides ? pair.words[0] : pair.words[1]) : null;

  const roles: Role[] = [
    ...Array<Role>(civils).fill('civil'),
    ...Array<Role>(gaiatos).fill('gaiato'),
    ...Array<Role>(aluados).fill('aluado'),
  ];
  const shuffledRoles = shuffleItems(roles, random);

  const players: MatchPlayer[] = validation.normalizedNames.map((name, index) => {
    const role = shuffledRoles[index];
    return {
      id: `player-${index + 1}`,
      name,
      role,
      word: role === 'civil' ? civilWord : role === 'gaiato' ? gaiatoWord : null,
      alive: true,
    };
  });

  return {
    phase: 'reveal',
    players,
    wordPairId: pair.id,
    civilWord,
    gaiatoWord,
    revealIndex: 0,
    isWordVisible: false,
    roundNumber: 0,
    startingPlayerId: null,
    lastEliminatedPlayer: null,
    pendingAluadoGuess: null,
    lastAluadoGuess: null,
    winner: null,
    winReason: null,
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

  const eligibleStarters = match.players.filter(
    (player) => player.role !== 'aluado',
  );
  const starter =
    eligibleStarters[pickRandomIndex(eligibleStarters.length, random)];
  return {
    ...match,
    phase: 'round',
    revealIndex: match.players.length,
    isWordVisible: false,
    roundNumber: 1,
    startingPlayerId: starter.id,
  };
}

function getCivilWinReason(players: readonly MatchPlayer[]): WinReason {
  const hadGaiatos = players.some((player) => player.role === 'gaiato');
  const hadAluados = players.some((player) => player.role === 'aluado');
  if (hadGaiatos && hadAluados) {
    return 'all_gaiatos_and_aluados_eliminated';
  }
  if (hadAluados) {
    return 'all_aluados_eliminated';
  }
  return 'all_gaiatos_eliminated';
}

function resolveAfterElimination(
  match: MatchState,
  players: readonly MatchPlayer[],
  lastEliminatedPlayer: MatchPlayer | null,
  lastAluadoGuess: AluadoGuessRecord | null,
  random: RandomSource,
): MatchState {
  const alivePlayers = players.filter((player) => player.alive);
  const aliveCivils = alivePlayers.filter((player) => player.role === 'civil');
  const aliveGaiatos = alivePlayers.filter((player) => player.role === 'gaiato');
  const aliveAluados = alivePlayers.filter((player) => player.role === 'aluado');

  if (aliveGaiatos.length === 0 && aliveAluados.length === 0) {
    return {
      ...match,
      phase: 'finished',
      players,
      lastEliminatedPlayer,
      pendingAluadoGuess: null,
      lastAluadoGuess,
      startingPlayerId: null,
      winner: 'civil',
      winReason: getCivilWinReason(players),
    };
  }

  if (aliveAluados.length === 0 && aliveCivils.length <= 1) {
    return {
      ...match,
      phase: 'finished',
      players,
      lastEliminatedPlayer,
      pendingAluadoGuess: null,
      lastAluadoGuess,
      startingPlayerId: null,
      winner: 'gaiato',
      winReason: 'civils_outnumbered',
    };
  }

  if (aliveGaiatos.length === 0 && aliveCivils.length <= 1) {
    return {
      ...match,
      phase: 'finished',
      players,
      lastEliminatedPlayer,
      pendingAluadoGuess: null,
      lastAluadoGuess,
      startingPlayerId: null,
      winner: 'aluado',
      winReason: 'civils_outnumbered',
    };
  }

  if (
    aliveCivils.length === 0 &&
    aliveGaiatos.length === 1 &&
    aliveAluados.length === 1
  ) {
    return {
      ...match,
      phase: 'aluado_guess',
      players,
      lastEliminatedPlayer,
      pendingAluadoGuess: {
        playerId: aliveAluados[0].id,
        reason: 'final_duel',
      },
      lastAluadoGuess,
      startingPlayerId: null,
    };
  }

  const nextStarter = alivePlayers[pickRandomIndex(alivePlayers.length, random)];
  return {
    ...match,
    phase: 'round',
    players,
    lastEliminatedPlayer,
    pendingAluadoGuess: null,
    lastAluadoGuess,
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
  const updatedPlayers = match.players.map((player) =>
    player.id === playerId ? eliminatedPlayer : player,
  );

  if (eliminatedPlayer.role === 'aluado') {
    return {
      ...match,
      phase: 'aluado_guess',
      players: updatedPlayers,
      lastEliminatedPlayer: eliminatedPlayer,
      pendingAluadoGuess: {
        playerId: eliminatedPlayer.id,
        reason: 'eliminated',
      },
      lastAluadoGuess: null,
      startingPlayerId: null,
    };
  }

  return resolveAfterElimination(
    match,
    updatedPlayers,
    eliminatedPlayer,
    null,
    random,
  );
}

export function submitAluadoGuess(
  match: MatchState,
  rawGuess: string,
  random: RandomSource = defaultRandomSource,
): MatchState {
  if (match.phase !== 'aluado_guess' || !match.pendingAluadoGuess) {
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

  if (correct) {
    return {
      ...match,
      phase: 'finished',
      pendingAluadoGuess: null,
      lastAluadoGuess: guessRecord,
      startingPlayerId: null,
      winner: 'aluado',
      winReason: 'aluado_guess_correct',
    };
  }

  if (reason === 'final_duel') {
    return {
      ...match,
      phase: 'finished',
      pendingAluadoGuess: null,
      lastAluadoGuess: guessRecord,
      startingPlayerId: null,
      winner: 'gaiato',
      winReason: 'final_duel_guess_wrong',
    };
  }

  return resolveAfterElimination(
    match,
    match.players,
    match.lastEliminatedPlayer,
    guessRecord,
    random,
  );
}

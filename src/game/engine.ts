import {
  defaultRandomSource,
  pickRandomIndex,
  shuffleItems,
  type RandomSource,
} from '../boundaries/randomSource';
import { DEFAULT_WORD_PAIRS } from './defaultWordPairs';
import type {
  MatchPlayer,
  MatchState,
  PlayerNamesValidationResult,
  Role,
  WordPair,
} from './types';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 16;

export interface StartMatchOptions {
  readonly playerNames: readonly string[];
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

export function defaultGaiatoCount(playerCount: number): number {
  if (playerCount <= 6) {
    return 1;
  }
  if (playerCount <= 11) {
    return 2;
  }
  return 3;
}

export function startMatch({
  playerNames,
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

  const pair = wordPairs[pickRandomIndex(wordPairs.length, random)];
  const swapSides = random.next() >= 0.5;
  const civilWord = swapSides ? pair.words[1] : pair.words[0];
  const gaiatoWord = swapSides ? pair.words[0] : pair.words[1];

  const gaiatoCount = defaultGaiatoCount(validation.normalizedNames.length);
  const civilCount = validation.normalizedNames.length - gaiatoCount;

  const roles: Role[] = [
    ...Array<Role>(civilCount).fill('civil'),
    ...Array<Role>(gaiatoCount).fill('gaiato'),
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

  const starter = match.players[pickRandomIndex(match.players.length, random)];
  return {
    ...match,
    phase: 'round',
    revealIndex: match.players.length,
    isWordVisible: false,
    roundNumber: 1,
    startingPlayerId: starter.id,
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

  const alivePlayers = updatedPlayers.filter((player) => player.alive);
  const aliveCivils = alivePlayers.filter((player) => player.role === 'civil').length;
  const aliveGaiatos = alivePlayers.filter((player) => player.role === 'gaiato').length;

  if (aliveGaiatos === 0) {
    return {
      ...match,
      phase: 'finished',
      players: updatedPlayers,
      lastEliminatedPlayer: eliminatedPlayer,
      startingPlayerId: null,
      winner: 'civil',
      winReason: 'all_gaiatos_eliminated',
    };
  }

  if (aliveCivils <= 1) {
    return {
      ...match,
      phase: 'finished',
      players: updatedPlayers,
      lastEliminatedPlayer: eliminatedPlayer,
      startingPlayerId: null,
      winner: 'gaiato',
      winReason: 'civils_outnumbered',
    };
  }

  const nextStarter = alivePlayers[pickRandomIndex(alivePlayers.length, random)];
  return {
    ...match,
    phase: 'round',
    players: updatedPlayers,
    lastEliminatedPlayer: eliminatedPlayer,
    roundNumber: match.roundNumber + 1,
    startingPlayerId: nextStarter.id,
  };
}

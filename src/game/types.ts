export type Role = 'civil' | 'desenrolado' | 'aluado';

export type Faction = 'civil' | 'desenrolado' | 'aluado';

export interface WordPair {
  readonly id: string;
  readonly words: readonly [string, string];
}

export type WordPairDeckFilter = 'all' | 'custom';

export type WordPairValidationError =
  | 'empty_word'
  | 'identical_words'
  | 'duplicate_pair';

export type WordPairValidationResult =
  | { readonly valid: true; readonly normalizedWords: readonly [string, string] }
  | { readonly valid: false; readonly error: WordPairValidationError };

export interface MatchPlayer {
  readonly id: string;
  readonly name: string;
  readonly role: Role;
  readonly word: string | null;
  readonly alive: boolean;
}

export type MatchPhase = 'reveal' | 'round' | 'aluado_guess' | 'finished';

export type WinReason =
  | 'all_desenrolados_eliminated'
  | 'all_aluados_eliminated'
  | 'all_desenrolados_and_aluados_eliminated'
  | 'civils_outnumbered'
  | 'aluado_guess_correct'
  | 'final_duel_guess_wrong';

export type AluadoGuessReason = 'eliminated' | 'final_duel';

export interface PendingAluadoGuess {
  readonly playerId: string;
  readonly reason: AluadoGuessReason;
}

export interface AluadoGuessRecord {
  readonly playerId: string;
  readonly playerName: string;
  readonly guess: string;
  readonly correct: boolean;
  readonly reason: AluadoGuessReason;
}

export type PlayerNamesValidationError =
  | 'too_few_players'
  | 'too_many_players'
  | 'empty_name'
  | 'duplicate_name';

export type PlayerNamesValidationResult =
  | { readonly valid: true; readonly normalizedNames: string[] }
  | { readonly valid: false; readonly error: PlayerNamesValidationError };

export interface RoleCounts {
  readonly desenrolados: number;
  readonly aluados: number;
}

export interface RoleDistribution extends RoleCounts {
  readonly civils: number;
}

export type RoleDistributionValidationError =
  | 'negative_count'
  | 'no_opponents'
  | 'too_few_civils'
  | 'civils_must_outnumber_opponents';

export type RoleDistributionValidationResult =
  | { readonly valid: true; readonly distribution: RoleDistribution }
  | { readonly valid: false; readonly error: RoleDistributionValidationError };

interface BaseMatchState {
  readonly players: readonly MatchPlayer[];
  readonly wordPairId: string;
  readonly civilWord: string;
  readonly desenroladoWord: string | null;
  readonly lastEliminatedPlayer: MatchPlayer | null;
  readonly lastRoundWasTie: boolean;
  readonly lastAluadoGuess: AluadoGuessRecord | null;
}

export interface RevealMatchState extends BaseMatchState {
  readonly phase: 'reveal';
  readonly revealIndex: number;
  readonly isWordVisible: boolean;
}

export interface RoundMatchState extends BaseMatchState {
  readonly phase: 'round';
  readonly roundNumber: number;
  readonly startingPlayerId: string;
}

export interface AluadoGuessMatchState extends BaseMatchState {
  readonly phase: 'aluado_guess';
  readonly roundNumber: number;
  readonly pendingAluadoGuess: PendingAluadoGuess;
}

export interface FinishedMatchState extends BaseMatchState {
  readonly phase: 'finished';
  readonly roundNumber: number;
  readonly winner: Faction;
  readonly winReason: WinReason;
}

export type MatchState =
  | RevealMatchState
  | RoundMatchState
  | AluadoGuessMatchState
  | FinishedMatchState;

export interface MatchScoreEntry {
  readonly playerId: string;
  readonly playerName: string;
  readonly pointsEarned: number;
}

export interface ScoreboardEntry {
  readonly name: string;
  readonly points: number;
}

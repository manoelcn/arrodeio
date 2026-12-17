export type Role = 'civil' | 'gaiato' | 'aluado';

export type Faction = 'civil' | 'gaiato' | 'aluado';

export interface WordPair {
  readonly id: string;
  readonly words: readonly [string, string];
}

export interface MatchPlayer {
  readonly id: string;
  readonly name: string;
  readonly role: Role;
  readonly word: string | null;
  readonly alive: boolean;
}

export type MatchPhase = 'reveal' | 'round' | 'finished';

export type WinReason = 'all_gaiatos_eliminated' | 'civils_outnumbered';

export type PlayerNamesValidationError =
  | 'too_few_players'
  | 'too_many_players'
  | 'empty_name'
  | 'duplicate_name';

export type PlayerNamesValidationResult =
  | { readonly valid: true; readonly normalizedNames: string[] }
  | { readonly valid: false; readonly error: PlayerNamesValidationError };

export interface MatchState {
  readonly phase: MatchPhase;
  readonly players: readonly MatchPlayer[];
  readonly wordPairId: string;
  readonly civilWord: string;
  readonly gaiatoWord: string;
  readonly revealIndex: number;
  readonly isWordVisible: boolean;
  readonly roundNumber: number;
  readonly startingPlayerId: string | null;
  readonly lastEliminatedPlayer: MatchPlayer | null;
  readonly winner: Faction | null;
  readonly winReason: WinReason | null;
}

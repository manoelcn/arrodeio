import type {
  Faction,
  PlayerNamesValidationError,
  Role,
  WinReason,
} from './types';

export const ROLE_LABEL: Record<Role, string> = {
  civil: 'Civil',
  gaiato: 'Gaiato',
  aluado: 'Aluado',
};

export const FACTION_WINNER_TITLE: Record<Faction, string> = {
  civil: 'Vitória dos Civis!',
  gaiato: 'Vitória dos Gaiatos!',
  aluado: 'Vitória dos Aluados!',
};

export const WIN_REASON_TEXT: Record<WinReason, string> = {
  all_gaiatos_eliminated: 'Todos os Gaiatos foram eliminados.',
  civils_outnumbered: 'Restou no máximo 1 Civil vivo na roda.',
};

export const PLAYER_VALIDATION_ERROR_TEXT: Record<
  PlayerNamesValidationError,
  string
> = {
  too_few_players: 'Cadastre pelo menos 3 jogadores para começar a partida.',
  too_many_players: 'O limite máximo é de 16 jogadores por sessão.',
  empty_name: 'Preencha o nome de todos os jogadores antes de iniciar.',
  duplicate_name: 'Existem nomes repetidos. Cada jogador precisa de um nome único.',
};

import type {
  Faction,
  PlayerNamesValidationError,
  Role,
  RoleDistributionValidationError,
  WinReason,
  WordPairValidationError,
} from './types';

export const ROLE_LABEL: Record<Role, string> = {
  civil: 'Civil',
  desenrolado: 'Desenrolado',
  aluado: 'Aluado',
};

export const FACTION_WINNER_TITLE: Record<Faction, string> = {
  civil: 'Vitória dos Civis!',
  desenrolado: 'Vitória dos Desenrolados!',
  aluado: 'Vitória dos Aluados!',
};

export const WIN_REASON_TEXT: Record<WinReason, string> = {
  all_desenrolados_eliminated: 'Todos os Desenrolados foram eliminados.',
  all_aluados_eliminated: 'Todos os Aluados foram eliminados.',
  all_desenrolados_and_aluados_eliminated:
    'Todos os Desenrolados e Aluados foram eliminados.',
  civils_outnumbered: 'Restou no máximo 1 Civil vivo na galera.',
  aluado_guess_correct: 'O Aluado acertou a palavra dos Civis!',
  final_duel_guess_wrong: 'O Aluado errou o palpite no duelo final.',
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

export const ROLE_DISTRIBUTION_ERROR_TEXT: Record<
  RoleDistributionValidationError,
  string
> = {
  negative_count: 'A quantidade de Desenrolados e Aluados não pode ser negativa.',
  no_opponents: 'Escolha pelo menos 1 Desenrolado ou 1 Aluado para a partida.',
  too_few_civils: 'A partida precisa ter pelo menos 2 Civis.',
  civils_must_outnumber_opponents:
    'A quantidade de Civis precisa ser maior do que a soma de Desenrolados e Aluados.',
};

export const WORD_PAIR_VALIDATION_ERROR_TEXT: Record<
  WordPairValidationError,
  string
> = {
  empty_word: 'Preencha as duas palavras do par.',
  identical_words: 'As duas palavras do par precisam ser diferentes.',
  duplicate_pair: 'Este par de palavras já existe.',
};

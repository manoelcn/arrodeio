import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import React from 'react';
import { ArrodeioApp } from './src/ArrodeioApp';
import { createMemoryKeyValueStore } from './src/boundaries/keyValueStore';
import { createSequenceRandomSource } from './src/boundaries/randomSource';
import type { WordPair } from './src/game/types';

const TEST_WORD_PAIRS: readonly WordPair[] = [
  { id: 'test-1', words: ['Café', 'Chá'] },
];

describe('ArrodeioApp — fluxo completo de Partida', () => {
  function openNewSession() {
    fireEvent.press(screen.getByText('Nova Sessão'));
  }

  function renderInSetup(props: React.ComponentProps<typeof ArrodeioApp> = {}) {
    const result = render(<ArrodeioApp wordPairs={TEST_WORD_PAIRS} {...props} />);
    openNewSession();
    return result;
  }

  function completeWordReveal(playerCount: number) {
    for (let i = 0; i < playerCount; i += 1) {
      fireEvent.press(screen.getByText('Ver minha palavra'));
      fireEvent.press(
        screen.getByText(
          i === playerCount - 1
            ? 'Esconder e começar partida'
            : 'Esconder e passar',
        ),
      );
    }
  }

  function startFivePlayerMatchInRound(randomValues: number[]) {
    const random = createSequenceRandomSource(randomValues);
    renderInSetup({ random });

    fireEvent.press(screen.getByText('+ Adicionar jogador'));
    fireEvent.press(screen.getByText('+ Adicionar jogador'));

    const names = ['Ana', 'Beto', 'Caio', 'Duda', 'Eva'];
    names.forEach((name, index) => {
      fireEvent.changeText(
        screen.getByLabelText(`Nome do jogador ${index + 1}`),
        name,
      );
    });

    fireEvent.press(screen.getByText('Iniciar partida'));
    completeWordReveal(names.length);
  }
  it('renders HomeScreen first and navigates to Nova Sessão, Palavras, and Como jogar', () => {
    render(<ArrodeioApp wordPairs={TEST_WORD_PAIRS} />);

    expect(screen.getByText('ARRODEIO')).toBeTruthy();
    expect(screen.getByText('Dedução e palavras na roda')).toBeTruthy();
    expect(screen.getByText('Nova Sessão')).toBeTruthy();
    expect(screen.getByText('📚 Palavras')).toBeTruthy();
    expect(screen.getByText('❓ Como jogar')).toBeTruthy();
    expect(
      screen.getByText('100% Offline • Sem anúncios • Open Source (MIT)'),
    ).toBeTruthy();
    expect(screen.queryByText(/Último grupo salvo:/)).toBeNull();

    // Open Palavras from Home and return to Home
    fireEvent.press(screen.getByText('📚 Palavras'));
    expect(screen.getByText('Meus Pares (0)')).toBeTruthy();
    fireEvent.press(screen.getByText('← Voltar'));
    expect(screen.getByText('Nova Sessão')).toBeTruthy();

    // Open Como jogar from Home and close back to Home
    fireEvent.press(screen.getByText('❓ Como jogar'));
    expect(screen.getByText('Papéis e facções')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));
    expect(screen.getByText('Nova Sessão')).toBeTruthy();

    // Open Nova Sessão and return to Home via ← Início
    fireEvent.press(screen.getByText('Nova Sessão'));
    expect(screen.getByText('Iniciar partida')).toBeTruthy();
    fireEvent.press(screen.getByText('← Início'));
    expect(screen.getByText('Nova Sessão')).toBeTruthy();
  });

  it('blocks starting with empty or duplicate names', () => {
    renderInSetup();

    fireEvent.press(screen.getByText('Iniciar partida'));
    expect(
      screen.getByText('Preencha o nome de todos os jogadores antes de iniciar.'),
    ).toBeTruthy();

    fireEvent.changeText(screen.getByLabelText('Nome do jogador 1'), 'Ana');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 2'), 'Beto');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 3'), 'ana');

    fireEvent.press(screen.getByText('Iniciar partida'));
    expect(
      screen.getByText(
        'Existem nomes repetidos. Cada jogador precisa de um nome único.',
      ),
    ).toBeTruthy();
  });

  it('plays a complete 4-player match through reveal, confirmation, elimination, and Civis victory', () => {
    // Sequence:
    // pair index=0 ('Café', 'Chá'), swapSides=false (civil='Café', desenrolado='Chá')
    // shuffle roles [civil, civil, civil, desenrolado] with 0.99 keeps desenrolado at index 3 ('Duda')
    // round 1 starter: 0.0 -> 'Ana', round 2 starter: 0.0 -> 'Beto'
    const random = createSequenceRandomSource([0.0, 0.0, 0.99, 0.99, 0.99, 0.0, 0.0]);

    renderInSetup({ random });

    fireEvent.press(screen.getByText('+ Adicionar jogador'));

    fireEvent.changeText(screen.getByLabelText('Nome do jogador 1'), 'Ana');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 2'), 'Beto');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 3'), 'Caio');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 4'), 'Duda');

    fireEvent.press(screen.getByText('Iniciar partida'));

    // Secret reveal for all 4 players
    const expectedOrder = [
      { name: 'Ana', word: 'Café', button: 'Esconder e passar' },
      { name: 'Beto', word: 'Café', button: 'Esconder e passar' },
      { name: 'Caio', word: 'Café', button: 'Esconder e passar' },
      { name: 'Duda', word: 'Chá', button: 'Esconder e começar partida' },
    ];

    for (const step of expectedOrder) {
      expect(screen.getByText('Passe o celular para')).toBeTruthy();
      expect(screen.getByText(step.name)).toBeTruthy();
      expect(screen.queryByText(step.word)).toBeNull();

      fireEvent.press(screen.getByText('Ver minha palavra'));
      expect(screen.getByText(step.word)).toBeTruthy();
      // Role must not be leaked on the reveal screen
      expect(screen.queryByText('Civil')).toBeNull();
      expect(screen.queryByText('Desenrolado')).toBeNull();

      fireEvent.press(screen.getByText(step.button));
    }

    // Round 1
    expect(screen.getByText('Rodada 1')).toBeTruthy();
    expect(screen.getByText('Quem começa a dar a dica')).toBeTruthy();

    // Tapping a player requires confirmation; canceling does not eliminate
    fireEvent.press(screen.getByLabelText('Eliminar Ana'));
    expect(
      screen.getByText(
        'Tem certeza que deseja eliminar Ana e revelar seu papel?',
      ),
    ).toBeTruthy();
    fireEvent.press(screen.getByText('Cancelar'));
    expect(screen.getByLabelText('Eliminar Ana')).toBeTruthy();

    // Confirm eliminating Ana (Civil) -> reveals role and advances to Round 2
    fireEvent.press(screen.getByLabelText('Eliminar Ana'));
    fireEvent.press(screen.getByRole('button', { name: 'Confirmar eliminação' }));

    expect(screen.getByText('Rodada 2')).toBeTruthy();
    expect(screen.getByText('Ana saiu da partida — Papel: Civil')).toBeTruthy();
    expect(screen.queryByLabelText('Eliminar Ana')).toBeNull();

    // Confirm eliminating Duda (Desenrolado) -> Civis win!
    fireEvent.press(screen.getByLabelText('Eliminar Duda'));
    fireEvent.press(screen.getByRole('button', { name: 'Confirmar eliminação' }));

    expect(screen.getByText('Vitória dos Civis!')).toBeTruthy();
    expect(screen.getByText('Todos os Desenrolados foram eliminados.')).toBeTruthy();
    expect(screen.getByText('Café')).toBeTruthy();
    expect(screen.getByText('Chá')).toBeTruthy();
    expect(screen.getAllByText('Civil')).toHaveLength(3);
    expect(screen.getAllByText('Desenrolado')).toHaveLength(1);
  });

  it('plays a complete 3-player match ending in Desenrolados victory and returns to setup', () => {
    // 3 players: [civil, civil, desenrolado] with 0.99 keeps desenrolado at index 2 ('Caio')
    const random = createSequenceRandomSource([0.0, 0.0, 0.99, 0.99, 0.0]);

    renderInSetup({ random });

    fireEvent.changeText(screen.getByLabelText('Nome do jogador 1'), 'Ana');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 2'), 'Beto');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 3'), 'Caio');

    fireEvent.press(screen.getByText('Iniciar partida'));

    for (let i = 0; i < 3; i += 1) {
      fireEvent.press(screen.getByText('Ver minha palavra'));
      fireEvent.press(
        screen.getByText(
          i === 2 ? 'Esconder e começar partida' : 'Esconder e passar',
        ),
      );
    }

    // Eliminate Ana (Civil) -> 1 Civil + 1 Desenrolado remain -> Desenrolados win!
    fireEvent.press(screen.getByLabelText('Eliminar Ana'));
    fireEvent.press(screen.getByRole('button', { name: 'Confirmar eliminação' }));

    expect(screen.getByText('Vitória dos Desenrolados!')).toBeTruthy();
    expect(
      screen.getByText('Restou no máximo 1 Civil vivo na roda.'),
    ).toBeTruthy();
    expect(screen.getByText('Palavra dos Desenrolados')).toBeTruthy();
    expect(screen.getByText('Café')).toBeTruthy();
    expect(screen.getByText('Chá')).toBeTruthy();

    fireEvent.press(screen.getByText('Nova partida'));
    expect(screen.getByDisplayValue('Ana')).toBeTruthy();
    expect(screen.getByDisplayValue('Beto')).toBeTruthy();
    expect(screen.getByDisplayValue('Caio')).toBeTruthy();
  });

  it('adjusts roles manually, blocks unbalanced setups, and omits Palavra dos Desenrolados when playing with 0 Desenrolados', () => {
    // 3 players with 0 Desenrolados and 1 Aluado -> [civil, civil, aluado]
    const random = createSequenceRandomSource([0.0, 0.0, 0.99, 0.99, 0.0]);

    renderInSetup({ random });

    fireEvent.changeText(screen.getByLabelText('Nome do jogador 1'), 'Ana');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 2'), 'Beto');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 3'), 'Caio');

    // Decrease Desenrolados from 1 to 0 -> 0 opponents -> blocked with clear alert
    fireEvent.press(screen.getByLabelText('Diminuir Desenrolados'));
    expect(
      screen.getByText('Escolha pelo menos 1 Desenrolado ou 1 Aluado para a partida.'),
    ).toBeTruthy();
    fireEvent.press(screen.getByText('Iniciar partida'));
    expect(screen.queryByText('Passe o celular para')).toBeNull();

    // Increase Aluados from 0 to 1 -> 2 Civis, 0 Desenrolados, 1 Aluado -> valid!
    fireEvent.press(screen.getByLabelText('Aumentar Aluados'));
    expect(
      screen.queryByText('Escolha pelo menos 1 Desenrolado ou 1 Aluado para a partida.'),
    ).toBeNull();

    fireEvent.press(screen.getByText('Iniciar partida'));

    // Ana (Civil) and Beto (Civil) see 'Café', Caio (Aluado) sees explicit Aluado notice
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Café')).toBeTruthy();
    fireEvent.press(screen.getByText('Esconder e passar'));

    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Café')).toBeTruthy();
    fireEvent.press(screen.getByText('Esconder e passar'));

    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Você é o Aluado!')).toBeTruthy();
    expect(screen.getByText('Você não recebeu palavra.')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();
    fireEvent.press(screen.getByText('Esconder e começar partida'));

    // Eliminate Caio (Aluado) -> opens Palpite do Aluado
    fireEvent.press(screen.getByLabelText('Eliminar Caio'));
    fireEvent.press(screen.getByRole('button', { name: 'Confirmar eliminação' }));

    expect(screen.getByText('Palpite do Aluado')).toBeTruthy();
    fireEvent.changeText(screen.getByLabelText('Palpite do Aluado'), 'Suco');
    fireEvent.press(screen.getByText('Confirmar palpite'));

    // Civis win and summary shows only Palavra dos Civis (no Palavra dos Desenrolados)
    expect(screen.getByText('Vitória dos Civis!')).toBeTruthy();
    expect(screen.getByText('Todos os Aluados foram eliminados.')).toBeTruthy();
    expect(screen.getByText('Palavra dos Civis')).toBeTruthy();
    expect(screen.queryByText('Palavra dos Desenrolados')).toBeNull();
  });

  it('handles Palpite do Aluado on elimination (wrong guess keeps word hidden, right guess wins)', () => {
    // 5 players: suggested 3 Civis (Ana, Beto, Caio), 1 Desenrolado (Duda), 1 Aluado (Eva)
    startFivePlayerMatchInRound([0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.0, 0.0]);

    // Eliminate Eva (Aluado) -> Palpite do Aluado
    fireEvent.press(screen.getByLabelText('Eliminar Eva'));
    fireEvent.press(screen.getByRole('button', { name: 'Confirmar eliminação' }));

    expect(screen.getByText('Palpite do Aluado')).toBeTruthy();

    // Empty and punctuation-only guesses are rejected
    fireEvent.press(screen.getByText('Confirmar palpite'));
    expect(
      screen.getByText('Digite uma palavra antes de confirmar o palpite.'),
    ).toBeTruthy();

    fireEvent.changeText(screen.getByLabelText('Palpite do Aluado'), '!!!');
    fireEvent.press(screen.getByText('Confirmar palpite'));
    expect(
      screen.getByText('Digite uma palavra antes de confirmar o palpite.'),
    ).toBeTruthy();
    expect(screen.getByText('Palpite do Aluado')).toBeTruthy();

    // Wrong guess does not leak civilWord ('Café') and continues to Round 2
    fireEvent.changeText(screen.getByLabelText('Palpite do Aluado'), 'Chá');
    fireEvent.press(screen.getByText('Confirmar palpite'));

    expect(screen.getByText('Rodada 2')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();
    expect(
      screen.getByText(/Palpite de Eva .* incorreto — a partida continua!/),
    ).toBeTruthy();
  });

  it('triggers final duel Palpite do Aluado when 1 Desenrolado and 1 Aluado remain with 0 Civis', () => {
    startFivePlayerMatchInRound([0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.0, 0.0, 0.0]);

    // Eliminate Ana (Civil), Beto (Civil), Caio (Civil) -> 0C, 1D, 1A -> Final Duel!
    for (const name of ['Ana', 'Beto', 'Caio']) {
      fireEvent.press(screen.getByLabelText(`Eliminar ${name}`));
      fireEvent.press(screen.getByRole('button', { name: 'Confirmar eliminação' }));
    }

    expect(screen.getByText('Duelo final')).toBeTruthy();
    expect(screen.getByText('Palpite do Aluado')).toBeTruthy();
    expect(
      screen.getByText(/Restaram apenas 1 Desenrolado e 1 Aluado!/),
    ).toBeTruthy();

    // Correct normalized guess -> Aluados win!
    fireEvent.changeText(screen.getByLabelText('Palpite do Aluado'), '  cafe! ');
    fireEvent.press(screen.getByText('Confirmar palpite'));

    expect(screen.getByText('Vitória dos Aluados!')).toBeTruthy();
    expect(screen.getByText('O Aluado acertou a palavra dos Civis!')).toBeTruthy();
  });

  it('records round ties without eliminating anyone and shows the second-turn reminder', () => {
    // 5 players: Ana(C), Beto(C), Caio(C), Duda(D), Eva(A)
    // Round 1 starter: 0.0 -> Ana; after tie 1: 0.99 -> Eva; after tie 2: 0.25 -> Beto
    startFivePlayerMatchInRound([0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.0, 0.99, 0.25]);

    expect(screen.getByText('Rodada 1')).toBeTruthy();
    expect(screen.getByText(/segundo turno rápido/i)).toBeTruthy();

    fireEvent.press(screen.getByText('Empate — ninguém saiu'));
    expect(screen.getByText('Rodada 2')).toBeTruthy();
    expect(screen.getByText('Empate na votação — ninguém saiu.')).toBeTruthy();
    expect(screen.getByLabelText('Eliminar Ana')).toBeTruthy();
    expect(screen.getByLabelText('Eliminar Eva')).toBeTruthy();

    fireEvent.press(screen.getByText('Empate — ninguém saiu'));
    expect(screen.getByText('Rodada 3')).toBeTruthy();
    expect(screen.getByLabelText('Eliminar Duda')).toBeTruthy();
  });

  it('abandons an in-progress match after confirmation without altering the session scoreboard', () => {
    // Match 1 (3 players: Ana(C), Beto(C), Caio(D)) -> eliminate Ana -> Desenrolados win (+10 Caio)
    // Match 2 starts -> abandon during round -> scoreboard still has Caio 10 pts
    const random = createSequenceRandomSource([
      0.0, 0.0, 0.99, 0.99, 0.0,
      0.0, 0.0, 0.99, 0.99, 0.0,
    ]);
    renderInSetup({ random });

    fireEvent.changeText(screen.getByLabelText('Nome do jogador 1'), 'Ana');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 2'), 'Beto');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 3'), 'Caio');
    fireEvent.press(screen.getByText('Iniciar partida'));
    completeWordReveal(3);

    fireEvent.press(screen.getByLabelText('Eliminar Ana'));
    fireEvent.press(screen.getByRole('button', { name: 'Confirmar eliminação' }));
    expect(screen.getByText('Vitória dos Desenrolados!')).toBeTruthy();
    expect(screen.getByText('10 pts')).toBeTruthy();

    // Start Match 2
    fireEvent.press(screen.getByText('Nova partida'));
    fireEvent.press(screen.getByText('Iniciar partida'));
    expect(screen.getByText('Passe o celular para')).toBeTruthy();

    // Trigger abandon modal, cancel first -> stays in match
    fireEvent.press(screen.getByText('Encerrar partida'));
    expect(screen.getByText('Encerrar partida?')).toBeTruthy();
    fireEvent.press(screen.getByText('Continuar partida'));
    expect(screen.getByText('Passe o celular para')).toBeTruthy();

    // Confirm abandon -> back to setup with intact scoreboard
    fireEvent.press(screen.getByText('Encerrar partida'));
    fireEvent.press(screen.getByText('Abandonar partida'));

    expect(screen.getByText('Placar da sessão em andamento')).toBeTruthy();
    expect(screen.getByText('1º Caio')).toBeTruthy();
    expect(screen.getByText('10 pts')).toBeTruthy();
  });

  it('accumulates scoreboard across matches, preserves points when adding or removing players, and resets on Encerrar sessão', () => {
    // Match 1 (3 players: Ana(C), Beto(C), Caio(D)) -> eliminate Caio -> Civis win (+2 Ana, +2 Beto, +0 Caio)
    // Match 2 (add Duda, remove Beto -> 3 players: Ana(C), Caio(C), Duda(D)) -> eliminate Duda -> Civis win (+2 Ana, +2 Caio, +0 Duda)
    const random = createSequenceRandomSource([
      0.0, 0.0, 0.99, 0.99, 0.0,
      0.0, 0.0, 0.99, 0.99, 0.0,
    ]);
    renderInSetup({ random });

    fireEvent.changeText(screen.getByLabelText('Nome do jogador 1'), 'Ana');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 2'), 'Beto');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 3'), 'Caio');
    fireEvent.press(screen.getByText('Iniciar partida'));
    completeWordReveal(3);

    fireEvent.press(screen.getByLabelText('Eliminar Caio'));
    fireEvent.press(screen.getByRole('button', { name: 'Confirmar eliminação' }));

    expect(screen.getByText('Vitória dos Civis!')).toBeTruthy();
    expect(screen.getByText('Placar da sessão')).toBeTruthy();
    expect(screen.getAllByText(/Vivo • \+2 pts/)).toHaveLength(2);
    expect(screen.getByText(/Eliminado • \+0 pts/)).toBeTruthy();

    // Nova partida: add Duda and remove Beto while keeping Ana and Caio
    fireEvent.press(screen.getByText('Nova partida'));
    fireEvent.press(screen.getByText('+ Adicionar jogador'));
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 4'), 'Duda');
    fireEvent.press(screen.getByLabelText('Remover jogador 2'));
    fireEvent.press(screen.getByText('Iniciar partida'));
    completeWordReveal(3);

    fireEvent.press(screen.getByLabelText('Eliminar Duda'));
    fireEvent.press(screen.getByRole('button', { name: 'Confirmar eliminação' }));

    // Accumulated totals: Ana 4 pts, Caio 2 pts, Duda 0 pts (Beto removed)
    expect(screen.getByText('4 pts')).toBeTruthy();
    expect(screen.getByText('2 pts')).toBeTruthy();
    expect(screen.getByText('0 pts')).toBeTruthy();
    expect(screen.queryByText('Beto')).toBeNull();

    // Encerrar sessão resets scoreboard and returns to HomeScreen with saved group
    fireEvent.press(screen.getByText('Encerrar sessão'));
    expect(screen.getByText('Nova Sessão')).toBeTruthy();
    expect(screen.getByText(/Último grupo salvo:/)).toBeTruthy();
    expect(screen.getByText(/3 jogadores/)).toBeTruthy();

    openNewSession();
    expect(screen.queryByText('Placar da sessão em andamento')).toBeNull();
    expect(screen.getByLabelText('Nome do jogador 1').props.value).toBe('Ana');
    expect(screen.getByLabelText('Nome do jogador 3').props.value).toBe('Duda');
  });

  it('persists last session player names via KeyValueStore and loads them with a zeroed scoreboard on reopen', async () => {
    const store = createMemoryKeyValueStore();
    const random = createSequenceRandomSource([0.0, 0.0, 0.99, 0.99, 0.99, 0.0]);

    const firstMount = renderInSetup({ random, store });

    fireEvent.press(screen.getByText('+ Adicionar jogador'));
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 1'), 'Ana');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 2'), 'Beto');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 3'), 'Caio');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 4'), 'Duda');
    fireEvent.press(screen.getByText('Iniciar partida'));
    completeWordReveal(4);

    fireEvent.press(screen.getByLabelText('Eliminar Duda'));
    fireEvent.press(screen.getByRole('button', { name: 'Confirmar eliminação' }));
    expect(screen.getByText('Vitória dos Civis!')).toBeTruthy();

    // Simulate reopening the app with the same persisted KeyValueStore
    firstMount.unmount();

    render(<ArrodeioApp wordPairs={TEST_WORD_PAIRS} store={store} />);

    // HomeScreen shows the saved group banner with truncated preview
    await waitFor(() => {
      expect(screen.getByText(/Último grupo salvo:/)).toBeTruthy();
      expect(screen.getByText(/4 jogadores/)).toBeTruthy();
      expect(screen.getByText(/\(Ana, Beto, Caio\.\.\.\)/)).toBeTruthy();
    });

    openNewSession();

    await waitFor(() => {
      expect(screen.getByLabelText('Nome do jogador 1').props.value).toBe('Ana');
      expect(screen.getByLabelText('Nome do jogador 2').props.value).toBe('Beto');
      expect(screen.getByLabelText('Nome do jogador 3').props.value).toBe('Caio');
      expect(screen.getByLabelText('Nome do jogador 4').props.value).toBe('Duda');
    });

    // Scoreboard must start zeroed on app reopen
    expect(screen.queryByText('Placar da sessão em andamento')).toBeNull();
  });

  it('creates, validates, edits, deletes, and persists Meus Pares separately from read-only Pares Padrão', async () => {
    const store = createMemoryKeyValueStore();
    const firstMount = renderInSetup({ store });

    // Open word management screen
    fireEvent.press(screen.getByText('Gerenciar palavras'));

    expect(screen.getByText('Meus Pares (0)')).toBeTruthy();
    expect(screen.getByText('Pares Padrão (1)')).toBeTruthy();
    expect(screen.getByText('Somente leitura')).toBeTruthy();
    expect(screen.getByText('Café • Chá')).toBeTruthy();
    expect(screen.queryByLabelText('Editar par Café e Chá')).toBeNull();
    expect(screen.queryByLabelText('Excluir par Café e Chá')).toBeNull();

    // Validation: empty words
    fireEvent.press(screen.getByText('Adicionar par'));
    await waitFor(() => {
      expect(screen.getByText('Preencha as duas palavras do par.')).toBeTruthy();
    });

    // Validation: identical words after normalization
    fireEvent.changeText(screen.getByLabelText('Primeira palavra'), 'Cuscuz');
    fireEvent.changeText(screen.getByLabelText('Segunda palavra'), 'cuscuz');
    fireEvent.press(screen.getByText('Adicionar par'));
    await waitFor(() => {
      expect(
        screen.getByText('As duas palavras do par precisam ser diferentes.'),
      ).toBeTruthy();
    });

    // Validation: duplicate of default pair (order-insensitive)
    fireEvent.changeText(screen.getByLabelText('Primeira palavra'), 'cha');
    fireEvent.changeText(screen.getByLabelText('Segunda palavra'), 'CAFE');
    fireEvent.press(screen.getByText('Adicionar par'));
    await waitFor(() => {
      expect(screen.getByText('Este par de palavras já existe.')).toBeTruthy();
    });

    // Create a valid custom pair
    fireEvent.changeText(screen.getByLabelText('Primeira palavra'), 'Cuscuz');
    fireEvent.changeText(screen.getByLabelText('Segunda palavra'), 'Tapioca');
    fireEvent.press(screen.getByText('Adicionar par'));
    await waitFor(() => {
      expect(screen.getByText('Meus Pares (1)')).toBeTruthy();
      expect(screen.getByText('Cuscuz • Tapioca')).toBeTruthy();
    });

    // Edit the custom pair
    fireEvent.press(screen.getByLabelText('Editar par Cuscuz e Tapioca'));
    fireEvent.changeText(screen.getByLabelText('Segunda palavra'), 'Pamonha');
    fireEvent.press(screen.getByText('Salvar alterações'));
    await waitFor(() => {
      expect(screen.getByText('Cuscuz • Pamonha')).toBeTruthy();
      expect(screen.queryByText('Cuscuz • Tapioca')).toBeNull();
    });

    // Reopen app and confirm persistence
    firstMount.unmount();
    renderInSetup({ store });
    await waitFor(() => {
      expect(screen.getByText('1 disponível')).toBeTruthy();
    });

    fireEvent.press(screen.getByText('Gerenciar palavras'));
    expect(screen.getByText('Cuscuz • Pamonha')).toBeTruthy();

    // Delete the custom pair
    fireEvent.press(screen.getByLabelText('Excluir par Cuscuz e Pamonha'));
    await waitFor(() => {
      expect(screen.getByText('Meus Pares (0)')).toBeTruthy();
      expect(screen.queryByText('Cuscuz • Pamonha')).toBeNull();
    });
  });

  it('disables Só Meus Pares when empty and plays exclusively with custom pairs when enabled', async () => {
    const store = createMemoryKeyValueStore();
    const random = createSequenceRandomSource([0.0, 0.0, 0.99, 0.99, 0.0]);

    renderInSetup({ random, store });

    const customOnlyRadio = screen.getByRole('radio', { name: /Só Meus Pares/ });
    expect(customOnlyRadio.props.accessibilityState.disabled).toBe(true);
    expect(
      screen.getByText(
        'Cadastre pelo menos 1 par em Meus Pares para jogar só com seus pares.',
      ),
    ).toBeTruthy();

    // Enter player names and adjust roles BEFORE navigating to Gerenciar palavras
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 1'), 'Ana');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 2'), 'Beto');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 3'), 'Caio');

    // Add a custom pair and return to setup
    fireEvent.press(screen.getByText('Gerenciar palavras'));
    fireEvent.changeText(screen.getByLabelText('Primeira palavra'), 'Cuscuz');
    fireEvent.changeText(screen.getByLabelText('Segunda palavra'), 'Tapioca');
    fireEvent.press(screen.getByText('Adicionar par'));
    await waitFor(() => {
      expect(screen.getByText('Cuscuz • Tapioca')).toBeTruthy();
    });
    fireEvent.press(screen.getByText('← Voltar'));

    // Entered names must be preserved after returning from Gerenciar palavras
    expect(screen.getByDisplayValue('Ana')).toBeTruthy();
    expect(screen.getByDisplayValue('Beto')).toBeTruthy();
    expect(screen.getByDisplayValue('Caio')).toBeTruthy();

    // Select Só Meus Pares
    const enabledCustomRadio = screen.getByRole('radio', {
      name: /Só Meus Pares/,
    });
    expect(enabledCustomRadio.props.accessibilityState.disabled).toBe(false);
    fireEvent.press(enabledCustomRadio);

    fireEvent.press(screen.getByText('Iniciar partida'));

    // First player must receive word from Meus Pares ('Cuscuz'), not 'Café'
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Cuscuz')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();
  });

  it('avoids repeating pairs across matches and sessions, auto-resets when exhausted, and supports manual history reset', async () => {
    const twoPairs: readonly WordPair[] = [
      { id: 'pair-1', words: ['Café', 'Chá'] },
      { id: 'pair-2', words: ['Praia', 'Piscina'] },
    ];
    const store = createMemoryKeyValueStore();
    // Each 3-player match abandoned during reveal consumes 4 random values:
    // pairIndex=0, swapSides=false, and 2 shuffle swaps keeping Civil at index 0 ('Ana')
    const random = createSequenceRandomSource([
      0.0, 0.0, 0.99, 0.99,
      0.0, 0.0, 0.99, 0.99,
      0.0, 0.0, 0.99, 0.99,
    ]);

    const firstMount = renderInSetup({ random, wordPairs: twoPairs, store });

    // Match 1 draws pair-1 ('Café')
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 1'), 'Ana');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 2'), 'Beto');
    fireEvent.changeText(screen.getByLabelText('Nome do jogador 3'), 'Caio');
    fireEvent.press(screen.getByText('Iniciar partida'));
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Café')).toBeTruthy();

    // Abandon and reopen app (new session) -> persisted history excludes pair-1
    fireEvent.press(screen.getByText('Encerrar partida'));
    fireEvent.press(screen.getByText('Abandonar partida'));
    firstMount.unmount();

    const secondMount = renderInSetup({ random, wordPairs: twoPairs, store });
    await waitFor(() => {
      expect(screen.getByLabelText('Nome do jogador 1').props.value).toBe('Ana');
    });

    // Match 2 draws pair-2 ('Praia') without repeating pair-1
    fireEvent.press(screen.getByText('Iniciar partida'));
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Praia')).toBeTruthy();

    // Abandon and start Match 3 -> both pairs used -> auto-resets and draws pair-1 ('Café') again
    fireEvent.press(screen.getByText('Encerrar partida'));
    fireEvent.press(screen.getByText('Abandonar partida'));
    fireEvent.press(screen.getByText('Iniciar partida'));
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Café')).toBeTruthy();

    // Abandon, open word management screen, and manually reset history
    fireEvent.press(screen.getByText('Encerrar partida'));
    fireEvent.press(screen.getByText('Abandonar partida'));
    fireEvent.press(screen.getByText('Gerenciar palavras'));

    expect(
      screen.getByText('1 de 2 pares já jogados sem repetição'),
    ).toBeTruthy();
    fireEvent.press(screen.getByText('Reiniciar histórico'));
    await waitFor(() => {
      expect(
        screen.getByText('0 de 2 pares já jogados sem repetição'),
      ).toBeTruthy();
      expect(screen.getByText('Histórico reiniciado.')).toBeTruthy();
    });

    secondMount.unmount();
  });

  it('opens and closes Como jogar from the setup screen with all rules while preserving draft names', () => {
    renderInSetup();

    fireEvent.changeText(screen.getByLabelText('Nome do jogador 1'), 'Ana');

    fireEvent.press(screen.getByRole('button', { name: 'Como jogar' }));

    // Roles
    expect(screen.getByText('Civil')).toBeTruthy();
    expect(screen.getByText('Desenrolado')).toBeTruthy();
    expect(screen.getByText('Aluado')).toBeTruthy();

    // Round order & Aluado 1st round rule
    expect(screen.getByText(/nunca começa a 1ª Rodada/i)).toBeTruthy();

    // Open voting & tie-breaker rule
    expect(screen.getByText(/segundo turno/i)).toBeTruthy();

    // Aluado guess
    expect(screen.getByText('Palpite do Aluado')).toBeTruthy();

    // Victory conditions including 1 Desenrolado × 1 Aluado duel
    expect(screen.getByText(/1 Desenrolado × 1 Aluado/)).toBeTruthy();

    // Scoreboard table
    expect(screen.getByText(/\+2 pts/)).toBeTruthy();
    expect(screen.getByText(/\+10 pts/)).toBeTruthy();
    expect(screen.getAllByText(/\+6 pts/).length).toBeGreaterThanOrEqual(2);

    fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));

    expect(screen.queryByText(/nunca começa a 1ª Rodada/i)).toBeNull();
    expect(screen.getByDisplayValue('Ana')).toBeTruthy();
  });

  it('opens and closes Como jogar during reveal, round, and Palpite do Aluado without losing state or leaking secrets', () => {
    // 5 players: [civil, civil, civil, desenrolado, aluado]
    // 0.99 keeps roles in order: Ana/Beto/Caio=Civil, Duda=Desenrolado, Eva=Aluado
    const random = createSequenceRandomSource([
      0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.0,
    ]);
    renderInSetup({ random });

    fireEvent.press(screen.getByText('+ Adicionar jogador'));
    fireEvent.press(screen.getByText('+ Adicionar jogador'));

    const names = ['Ana', 'Beto', 'Caio', 'Duda', 'Eva'];
    names.forEach((name, index) => {
      fireEvent.changeText(
        screen.getByLabelText(`Nome do jogador ${index + 1}`),
        name,
      );
    });

    fireEvent.press(screen.getByText('Iniciar partida'));

    // 1. During word reveal (before Ana reveals her word)
    expect(screen.getByText('Passe o celular para')).toBeTruthy();
    expect(screen.getByText('Ana')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Como jogar' }));
    expect(screen.getByText('Papéis e facções')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));

    expect(screen.getByText('Passe o celular para')).toBeTruthy();
    expect(screen.getByText('Ana')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();

    // Finish reveal for all 5 players
    completeWordReveal(names.length);

    // 2. During active Round 1
    expect(screen.getByText('Rodada 1')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Como jogar' }));
    expect(screen.getByText('Papéis e facções')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Entendi, voltar' }));

    expect(screen.getByText('Rodada 1')).toBeTruthy();
    expect(screen.getByLabelText('Eliminar Eva')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();

    // 3. During Palpite do Aluado (eliminate Eva, type partial guess, open/close Como jogar)
    fireEvent.press(screen.getByLabelText('Eliminar Eva'));
    fireEvent.press(
      screen.getByRole('button', { name: 'Confirmar eliminação' }),
    );
    expect(screen.getByText('Palpite do Aluado')).toBeTruthy();

    fireEvent.changeText(screen.getByLabelText('Palpite do Aluado'), 'Caf');
    fireEvent.press(screen.getByRole('button', { name: 'Como jogar' }));
    expect(screen.getByText('Papéis e facções')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));

    expect(screen.getByText('Palpite do Aluado')).toBeTruthy();
    expect(screen.getByDisplayValue('Caf')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();
  });
});

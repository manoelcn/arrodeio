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
    fireEvent.press(screen.getByText('Bora Jogar'));
  }

  function renderInSetup(props: React.ComponentProps<typeof ArrodeioApp> = {}) {
    const result = render(<ArrodeioApp wordPairs={TEST_WORD_PAIRS} {...props} />);
    openNewSession();
    return result;
  }

  function addPlayers(names: readonly string[]) {
    for (const name of names) {
      fireEvent.changeText(screen.getByLabelText('Nome do jogador'), name);
      fireEvent.press(screen.getByLabelText('Adicionar jogador'));
    }
  }

  function completeWordReveal(playerCount: number) {
    for (let i = 0; i < playerCount; i += 1) {
      fireEvent.press(screen.getByText('Ver minha palavra'));
      fireEvent.press(
        screen.getByText(
          i === playerCount - 1
            ? 'Esconder e começar Rodada 1 →'
            : 'Esconder e passar →',
        ),
      );
    }
  }

  function startFivePlayerMatchInRound(randomValues: number[]) {
    const random = createSequenceRandomSource(randomValues);
    renderInSetup({ random });

    const names = ['Ana', 'Beto', 'Caio', 'Duda', 'Eva'];
    addPlayers(names);

    fireEvent.press(screen.getByText('Começar Partida!'));
    completeWordReveal(names.length);
  }

  it('renders HomeScreen first and navigates to Nova Sessão, Palavras, and Como jogar', () => {
    render(<ArrodeioApp wordPairs={TEST_WORD_PAIRS} />);

    expect(screen.getByText('ARRODEIO')).toBeTruthy();
    expect(screen.getByText('Sem arrodeio: quem é o infiltrado?')).toBeTruthy();
    expect(screen.queryByText(/impostor/i)).toBeNull();
    expect(screen.getByText('CIVIL')).toBeTruthy();
    expect(screen.getByText('DESENROLADO')).toBeTruthy();
    expect(screen.getByText('ALUADO')).toBeTruthy();
    expect(screen.getByText('Descubra quem tá só arrodeando!')).toBeTruthy();
    expect(
      screen.getByText(
        'Dê sua dica sem entregar o ouro e pegue quem tá só inventando.',
      ),
    ).toBeTruthy();
    expect(screen.getByText('Bora Jogar')).toBeTruthy();
    expect(screen.getByText('📚 Palavras')).toBeTruthy();
    expect(screen.getByText('❓ Como jogar')).toBeTruthy();

    // Open Palavras from Home and return to Home
    fireEvent.press(screen.getByText('📚 Palavras'));
    expect(screen.getByText('PALAVRAS')).toBeTruthy();
    expect(screen.getByText('↻ Hist.')).toBeTruthy();
    expect(screen.getByText('Ver banco de palavras (1)')).toBeTruthy();
    expect(screen.queryByText('Café × Chá')).toBeNull();
    expect(screen.queryByText(/Meus Pares/i)).toBeNull();
    fireEvent.press(screen.getByText('← Início'));
    expect(screen.getByText('Bora Jogar')).toBeTruthy();

    // Open Como jogar full screen from Home and return via ← Início
    fireEvent.press(screen.getByText('❓ Como jogar'));
    expect(screen.getByText('COMO JOGAR')).toBeTruthy();
    expect(screen.getByText('1. PASSA-CELULAR E PAPÉIS')).toBeTruthy();
    expect(screen.queryByText('Voltar pra partida')).toBeNull();
    fireEvent.press(screen.getByText('← Início'));
    expect(screen.getByText('Bora Jogar')).toBeTruthy();

    // Open Nova Sessão and return to Home via ← Início
    fireEvent.press(screen.getByText('Bora Jogar'));
    expect(screen.getByText('NOVA SESSÃO')).toBeTruthy();
    expect(screen.getByText('0/16')).toBeTruthy();
    expect(screen.getByText('JOGADORES')).toBeTruthy();
    expect(screen.getByText('DISTRIBUIÇÃO')).toBeTruthy();
    expect(screen.queryByText('BARALHO DE PALAVRAS')).toBeNull();
    expect(screen.queryByText(/Meus Pares/i)).toBeNull();
    expect(screen.getByText('Começar Partida!')).toBeTruthy();
    fireEvent.press(screen.getByText('← Início'));
    expect(screen.getByText('Bora Jogar')).toBeTruthy();
  });

  it('blocks starting with too few players and blocks empty or duplicate names', () => {
    renderInSetup();

    fireEvent.press(screen.getByText('Começar Partida!'));
    expect(
      screen.getByText('Cadastre pelo menos 3 jogadores para começar a partida.'),
    ).toBeTruthy();

    // Empty name on add
    fireEvent.press(screen.getByLabelText('Adicionar jogador'));
    expect(screen.getByText('Digite um nome antes de adicionar.')).toBeTruthy();

    // Duplicate name on add
    addPlayers(['Ana', 'Beto']);
    fireEvent.changeText(screen.getByLabelText('Nome do jogador'), 'ana');
    fireEvent.press(screen.getByLabelText('Adicionar jogador'));
    expect(screen.getByText('Já existe um jogador com esse nome.')).toBeTruthy();
  });

  it('plays a complete 4-player match through reveal, confirmation, elimination, and Civis victory', () => {
    // Sequence:
    // pair index=0 ('Café', 'Chá'), swapSides=false (civil='Café', desenrolado='Chá')
    // shuffle roles [civil, civil, civil, desenrolado] with 0.99 keeps desenrolado at index 3 ('Duda')
    // round 1 starter: 0.0 -> 'Ana', round 2 starter: 0.0 -> 'Beto'
    const random = createSequenceRandomSource([0.0, 0.0, 0.99, 0.99, 0.99, 0.0, 0.0]);

    renderInSetup({ random });
    addPlayers(['Ana', 'Beto', 'Caio', 'Duda']);

    fireEvent.press(screen.getByText('Começar Partida!'));

    // Secret reveal for all 4 players
    const expectedOrder = [
      { name: 'Ana', word: 'Café', button: 'Esconder e passar →' },
      { name: 'Beto', word: 'Café', button: 'Esconder e passar →' },
      { name: 'Caio', word: 'Café', button: 'Esconder e passar →' },
      { name: 'Duda', word: 'Chá', button: 'Esconder e começar Rodada 1 →' },
    ];

    for (const step of expectedOrder) {
      expect(screen.getByText('PASSE O CELULAR PARA')).toBeTruthy();
      expect(screen.getAllByText(step.name).length).toBeGreaterThanOrEqual(1);
      expect(screen.queryByText(step.word)).toBeNull();

      fireEvent.press(screen.getByText('Ver minha palavra'));
      expect(screen.getByText(step.word)).toBeTruthy();
      // Role must not be leaked on the reveal screen
      expect(screen.queryByText('CIVIL')).toBeNull();
      expect(screen.queryByText('DESENROLADO')).toBeNull();

      fireEvent.press(screen.getByText(step.button));
    }

    // Round 1
    expect(screen.getByText('RODADA 01')).toBeTruthy();
    expect(screen.getByText('COMEÇA A DICA')).toBeTruthy();
    expect(screen.getByRole('button', { name: '❓ Ajuda' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sair' })).toBeTruthy();

    // Tapping a player requires confirmation; canceling does not eliminate
    fireEvent.press(screen.getByLabelText('Eliminar Ana'));
    expect(
      screen.getByText(
        'O papel real de Ana será revelado imediatamente para toda a galera.',
      ),
    ).toBeTruthy();
    fireEvent.press(screen.getByText('Cancelar'));
    expect(screen.getByLabelText('Eliminar Ana')).toBeTruthy();

    // Confirm eliminating Ana (Civil) -> opens EliminatedRevealScreen and advances to Round 2
    fireEvent.press(screen.getByLabelText('Eliminar Ana'));
    fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));

    expect(screen.getByText('ELIMINADO DA RODADA')).toBeTruthy();
    expect(screen.getByText('Ana')).toBeTruthy();
    expect(screen.getByText('ERA CIVIL')).toBeTruthy();
    expect(screen.getByText('Vixe! A galera eliminou um Civil...')).toBeTruthy();
    fireEvent.press(screen.getByText('Continuar'));

    expect(screen.getByText('RODADA 02')).toBeTruthy();
    expect(screen.queryByText('ÚLTIMA ELIMINAÇÃO')).toBeNull();
    expect(screen.queryByText(/Ana saiu da partida/)).toBeNull();
    expect(screen.queryByLabelText('Eliminar Ana')).toBeNull();

    // Confirm eliminating Duda (Desenrolado) -> EliminatedRevealScreen -> Civis win!
    fireEvent.press(screen.getByLabelText('Eliminar Duda'));
    fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));

    expect(screen.getByText('ELIMINADO DA RODADA')).toBeTruthy();
    expect(screen.getByText('Duda')).toBeTruthy();
    expect(screen.getByText('ERA DESENROLADO')).toBeTruthy();
    expect(
      screen.getByText('A casa caiu! Vocês pegaram um Desenrolado!'),
    ).toBeTruthy();
    fireEvent.press(screen.getByText('Ver Resultado Final →'));

    expect(screen.getByText('VITÓRIA DOS CIVIS!')).toBeTruthy();
    expect(screen.getByText('Todos os Desenrolados foram eliminados.')).toBeTruthy();
    expect(screen.getByText('Café')).toBeTruthy();
    expect(screen.getByText('Chá')).toBeTruthy();
    expect(screen.getAllByText('CIVIL')).toHaveLength(3);
    expect(screen.getAllByText('DESENROLADO')).toHaveLength(1);
  });

  it('plays a complete 3-player match ending in Desenrolados victory and returns to setup', () => {
    // 3 players: [civil, civil, desenrolado] with 0.99 keeps desenrolado at index 2 ('Caio')
    const random = createSequenceRandomSource([0.0, 0.0, 0.99, 0.99, 0.0]);

    renderInSetup({ random });
    addPlayers(['Ana', 'Beto', 'Caio']);

    fireEvent.press(screen.getByText('Começar Partida!'));
    completeWordReveal(3);

    // Eliminate Ana (Civil) -> 1 Civil + 1 Desenrolado remain -> Desenrolados win!
    fireEvent.press(screen.getByLabelText('Eliminar Ana'));
    fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));
    expect(screen.getByText('ERA CIVIL')).toBeTruthy();
    fireEvent.press(screen.getByText('Ver Resultado Final →'));

    expect(screen.getByText('VITÓRIA DOS DESENROLADOS!')).toBeTruthy();
    expect(
      screen.getByText('Restou no máximo 1 Civil vivo na galera.'),
    ).toBeTruthy();
    expect(screen.getByText('PALAVRA DESENROLADOS')).toBeTruthy();
    expect(screen.getByText('Café')).toBeTruthy();
    expect(screen.getByText('Chá')).toBeTruthy();

    fireEvent.press(screen.getByText('Nova partida'));
    expect(screen.getByLabelText('Remover Ana')).toBeTruthy();
    expect(screen.getByLabelText('Remover Beto')).toBeTruthy();
    expect(screen.getByLabelText('Remover Caio')).toBeTruthy();
  });

  it('adjusts roles manually, blocks unbalanced setups, and shows — for Palavra Desenrolados when playing with 0 Desenrolados', () => {
    // 3 players with 0 Desenrolados and 1 Aluado -> [civil, civil, aluado]
    const random = createSequenceRandomSource([0.0, 0.0, 0.99, 0.99, 0.0]);

    renderInSetup({ random });
    addPlayers(['Ana', 'Beto', 'Caio']);

    // Decrease Desenrolados from 1 to 0 -> 0 opponents -> blocked with clear alert
    fireEvent.press(screen.getByLabelText('Diminuir Desenrolados'));
    expect(
      screen.getByText('Escolha pelo menos 1 Desenrolado ou 1 Aluado para a partida.'),
    ).toBeTruthy();
    fireEvent.press(screen.getByText('Começar Partida!'));
    expect(screen.queryByText('PASSE O CELULAR PARA')).toBeNull();

    // Increase Aluados from 0 to 1 -> 2 Civis, 0 Desenrolados, 1 Aluado -> valid!
    fireEvent.press(screen.getByLabelText('Aumentar Aluados'));
    expect(
      screen.queryByText('Escolha pelo menos 1 Desenrolado ou 1 Aluado para a partida.'),
    ).toBeNull();

    fireEvent.press(screen.getByText('Começar Partida!'));

    // Ana (Civil) and Beto (Civil) see 'Café', Caio (Aluado) sees explicit Aluado notice
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Café')).toBeTruthy();
    fireEvent.press(screen.getByText('Esconder e passar →'));

    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Café')).toBeTruthy();
    fireEvent.press(screen.getByText('Esconder e passar →'));

    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('VOCÊ É O ALUADO!')).toBeTruthy();
    expect(screen.getByText('Sem palavra!')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();
    fireEvent.press(screen.getByText('Esconder e começar Rodada 1 →'));

    // Eliminate Caio (Aluado) -> opens EliminatedRevealScreen -> Palpite do Aluado
    fireEvent.press(screen.getByLabelText('Eliminar Caio'));
    fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));
    expect(screen.getByText('ERA ALUADO')).toBeTruthy();
    fireEvent.press(screen.getByText('Ir para o Palpite do Aluado →'));

    expect(screen.getByText('PALPITE DO ALUADO')).toBeTruthy();
    fireEvent.changeText(screen.getByLabelText('Palpite do Aluado'), 'Suco');
    fireEvent.press(screen.getByText('Confirmar Palpite'));

    // Civis win and summary shows both word cards with — for PALAVRA DESENROLADOS
    expect(screen.getByText('VITÓRIA DOS CIVIS!')).toBeTruthy();
    expect(screen.getByText('Todos os Aluados foram eliminados.')).toBeTruthy();
    expect(screen.getByText('PALAVRA CIVIS')).toBeTruthy();
    expect(screen.getByText('PALAVRA DESENROLADOS')).toBeTruthy();
    expect(screen.getByText('—')).toBeTruthy();
  });

  it('handles Palpite do Aluado on elimination (wrong guess keeps word hidden, right guess wins)', () => {
    // 5 players: suggested 3 Civis (Ana, Beto, Caio), 1 Desenrolado (Duda), 1 Aluado (Eva)
    startFivePlayerMatchInRound([0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.0, 0.0]);

    // Eliminate Eva (Aluado) -> EliminatedRevealScreen -> Palpite do Aluado
    fireEvent.press(screen.getByLabelText('Eliminar Eva'));
    fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));
    expect(screen.getByText('ERA ALUADO')).toBeTruthy();
    expect(
      screen.getByText(
        'Pegaram o Aluado! Mas ele ainda tem direito a um palpite!',
      ),
    ).toBeTruthy();
    fireEvent.press(screen.getByText('Ir para o Palpite do Aluado →'));

    expect(screen.getByText('PALPITE DO ALUADO')).toBeTruthy();

    // Empty and punctuation-only guesses are rejected
    fireEvent.press(screen.getByText('Confirmar Palpite'));
    expect(
      screen.getByText('Digite uma palavra antes de confirmar o palpite.'),
    ).toBeTruthy();

    fireEvent.changeText(screen.getByLabelText('Palpite do Aluado'), '!!!');
    fireEvent.press(screen.getByText('Confirmar Palpite'));
    expect(
      screen.getByText('Digite uma palavra antes de confirmar o palpite.'),
    ).toBeTruthy();
    expect(screen.getByText('PALPITE DO ALUADO')).toBeTruthy();

    // Wrong guess keeps the screen with inline feedback without leaking civilWord ('Café')
    fireEvent.changeText(screen.getByLabelText('Palpite do Aluado'), 'Chá');
    fireEvent.press(screen.getByText('Confirmar Palpite'));

    expect(screen.getByText('PALPITE DO ALUADO')).toBeTruthy();
    expect(
      screen.getByText('Errou! A palavra dos Civis continua em segredo.'),
    ).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();
    expect(screen.queryByText('RODADA 02')).toBeNull();

    // Tapping "Seguir para próxima rodada" advances to Round 2
    fireEvent.press(screen.getByText('Seguir para próxima rodada'));

    expect(screen.getByText('RODADA 02')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();
    expect(screen.queryByText('ÚLTIMA ELIMINAÇÃO')).toBeNull();
  });

  it('triggers final duel Palpite do Aluado when 1 Desenrolado and 1 Aluado remain with 0 Civis', () => {
    startFivePlayerMatchInRound([0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.0, 0.0, 0.0]);

    // Eliminate Ana (Civil), Beto (Civil) -> next round; Caio (Civil) -> 0C, 1D, 1A -> Final Duel!
    for (const name of ['Ana', 'Beto']) {
      fireEvent.press(screen.getByLabelText(`Eliminar ${name}`));
      fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));
      fireEvent.press(screen.getByText('Continuar'));
    }

    fireEvent.press(screen.getByLabelText('Eliminar Caio'));
    fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));
    expect(screen.getByText('ERA CIVIL')).toBeTruthy();
    fireEvent.press(screen.getByText('Ir para o Duelo Final →'));

    expect(screen.getByText('DUELO FINAL 1×1')).toBeTruthy();
    expect(
      screen.getByText('Duelo Final: 1 Desenrolado × 1 Aluado!'),
    ).toBeTruthy();

    // Correct normalized guess -> Aluados win directly!
    fireEvent.changeText(screen.getByLabelText('Palpite do Aluado'), '  cafe! ');
    fireEvent.press(screen.getByText('Confirmar Palpite'));

    expect(screen.getByText('VITÓRIA DOS ALUADOS!')).toBeTruthy();
    expect(screen.getByText('O Aluado acertou a palavra dos Civis!')).toBeTruthy();
    expect(screen.getByText('PALAVRA CIVIS')).toBeTruthy();
    expect(screen.getByText('PALAVRA DESENROLADOS')).toBeTruthy();
    expect(screen.getByText('Café')).toBeTruthy();
    expect(screen.getByText('Chá')).toBeTruthy();
    expect(screen.getByText('PLACAR DA SESSÃO')).toBeTruthy();
    expect(screen.getByText('+6')).toBeTruthy();
    expect(screen.getByText('6 pts')).toBeTruthy();
  });

  it('goes directly to MatchSummaryScreen when Aluado misses in final duel 1×1', () => {
    startFivePlayerMatchInRound([0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.0, 0.0, 0.0]);

    for (const name of ['Ana', 'Beto']) {
      fireEvent.press(screen.getByLabelText(`Eliminar ${name}`));
      fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));
      fireEvent.press(screen.getByText('Continuar'));
    }

    fireEvent.press(screen.getByLabelText('Eliminar Caio'));
    fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));
    fireEvent.press(screen.getByText('Ir para o Duelo Final →'));

    expect(screen.getByText('DUELO FINAL 1×1')).toBeTruthy();
    fireEvent.changeText(screen.getByLabelText('Palpite do Aluado'), 'Suco');
    fireEvent.press(screen.getByText('Confirmar Palpite'));

    expect(screen.queryByText('Seguir para próxima rodada')).toBeNull();
    expect(screen.getByText('VITÓRIA DOS DESENROLADOS!')).toBeTruthy();
  });

  it('records round ties without eliminating anyone and shows the second-turn reminder', () => {
    // 5 players: Ana(C), Beto(C), Caio(C), Duda(D), Eva(A)
    // Round 1 starter: 0.0 -> Ana; after tie 1: 0.99 -> Eva; after tie 2: 0.25 -> Beto
    startFivePlayerMatchInRound([0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.0, 0.99, 0.25]);

    expect(screen.getByText('RODADA 01')).toBeTruthy();
    expect(screen.getByText(/2º turno rápido/i)).toBeTruthy();

    fireEvent.press(screen.getByText('🤝 Empate — ninguém saiu'));
    expect(screen.getByText('RODADA 02')).toBeTruthy();
    expect(screen.getByText('Empate na votação — ninguém saiu.')).toBeTruthy();
    expect(screen.getByLabelText('Eliminar Ana')).toBeTruthy();
    expect(screen.getByLabelText('Eliminar Eva')).toBeTruthy();

    fireEvent.press(screen.getByText('🤝 Empate — ninguém saiu'));
    expect(screen.getByText('RODADA 03')).toBeTruthy();
    expect(screen.getByLabelText('Eliminar Duda')).toBeTruthy();
  });

  it('abandons an in-progress match after confirmation without altering the session scoreboard', () => {
    // Match 1 (3 players: Ana(C), Beto(C), Caio(D)) -> eliminate Ana -> Desenrolados win (+10 Caio)
    // Match 2 starts -> abandon during reveal -> scoreboard still has Caio 10 pts
    const random = createSequenceRandomSource([
      0.0, 0.0, 0.99, 0.99, 0.0,
      0.0, 0.0, 0.99, 0.99, 0.0,
    ]);
    renderInSetup({ random });

    addPlayers(['Ana', 'Beto', 'Caio']);
    fireEvent.press(screen.getByText('Começar Partida!'));
    completeWordReveal(3);

    fireEvent.press(screen.getByLabelText('Eliminar Ana'));
    fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));
    fireEvent.press(screen.getByText('Ver Resultado Final →'));
    expect(screen.getByText('VITÓRIA DOS DESENROLADOS!')).toBeTruthy();
    expect(screen.getByText('10 pts')).toBeTruthy();

    // Start Match 2
    fireEvent.press(screen.getByText('Nova partida'));
    fireEvent.press(screen.getByText('Começar Partida!'));
    expect(screen.getByText('PASSE O CELULAR PARA')).toBeTruthy();

    // Trigger abandon modal, cancel first -> stays in match
    fireEvent.press(screen.getByText('Sair'));
    expect(screen.getByText('Abandonar partida?')).toBeTruthy();
    fireEvent.press(screen.getByText('Continuar'));
    expect(screen.getByText('PASSE O CELULAR PARA')).toBeTruthy();

    // Confirm abandon -> back to setup with intact scoreboard
    fireEvent.press(screen.getByText('Sair'));
    fireEvent.press(screen.getByText('Abandonar'));

    expect(screen.getByText('PLACAR DA SESSÃO')).toBeTruthy();
    expect(screen.getByText('1º')).toBeTruthy();
    expect(screen.getByText('10 pts')).toBeTruthy();
  });

  it('accumulates scoreboard across matches, preserves points when adding or removing players, and resets on Encerrar Sessão', () => {
    // Match 1 (3 players: Ana(C), Beto(C), Caio(D)) -> eliminate Caio -> Civis win (+2 Ana, +2 Beto, +0 Caio)
    // Match 2 (add Duda, remove Beto -> 3 players: Ana(C), Caio(C), Duda(D)) -> eliminate Duda -> Civis win (+2 Ana, +2 Caio, +0 Duda)
    const random = createSequenceRandomSource([
      0.0, 0.0, 0.99, 0.99, 0.0,
      0.0, 0.0, 0.99, 0.99, 0.0,
    ]);
    renderInSetup({ random });

    addPlayers(['Ana', 'Beto', 'Caio']);
    fireEvent.press(screen.getByText('Começar Partida!'));
    completeWordReveal(3);

    fireEvent.press(screen.getByLabelText('Eliminar Caio'));
    fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));
    fireEvent.press(screen.getByText('Ver Resultado Final →'));

    expect(screen.getByText('VITÓRIA DOS CIVIS!')).toBeTruthy();
    expect(screen.getByText('PLACAR DA SESSÃO')).toBeTruthy();
    expect(screen.getAllByText('+2')).toHaveLength(2);

    // Nova Partida: add Duda and remove Beto while keeping Ana and Caio
    fireEvent.press(screen.getByText('Nova partida'));
    addPlayers(['Duda']);
    fireEvent.press(screen.getByLabelText('Remover Beto'));
    fireEvent.press(screen.getByText('Começar Partida!'));
    completeWordReveal(3);

    fireEvent.press(screen.getByLabelText('Eliminar Duda'));
    fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));
    fireEvent.press(screen.getByText('Ver Resultado Final →'));

    // Accumulated totals: Ana 4 pts, Caio 2 pts, Duda 0 pts (Beto removed)
    expect(screen.getByText('4 pts')).toBeTruthy();
    expect(screen.getByText('2 pts')).toBeTruthy();
    expect(screen.getByText('0 pts')).toBeTruthy();
    expect(screen.queryByText('Beto')).toBeNull();

    // Encerrar sessão resets scoreboard and returns to HomeScreen
    fireEvent.press(screen.getByText('Encerrar sessão'));
    expect(screen.getByText('Bora Jogar')).toBeTruthy();

    openNewSession();
    expect(screen.queryByText('PLACAR DA SESSÃO')).toBeNull();
    expect(screen.getByText('Ana')).toBeTruthy();
    expect(screen.getByText('Duda')).toBeTruthy();
  });

  it('persists last session player names via KeyValueStore and loads them with a zeroed scoreboard on reopen', async () => {
    const store = createMemoryKeyValueStore();
    const random = createSequenceRandomSource([0.0, 0.0, 0.99, 0.99, 0.99, 0.0]);

    const firstMount = renderInSetup({ random, store });

    addPlayers(['Ana', 'Beto', 'Caio', 'Duda']);
    fireEvent.press(screen.getByText('Começar Partida!'));
    completeWordReveal(4);

    fireEvent.press(screen.getByLabelText('Eliminar Duda'));
    fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));
    fireEvent.press(screen.getByText('Ver Resultado Final →'));
    expect(screen.getByText('VITÓRIA DOS CIVIS!')).toBeTruthy();

    // Simulate reopening the app with the same persisted KeyValueStore
    firstMount.unmount();

    render(<ArrodeioApp wordPairs={TEST_WORD_PAIRS} store={store} />);

    openNewSession();

    await waitFor(() => {
      expect(screen.getByText('Ana')).toBeTruthy();
      expect(screen.getByText('Beto')).toBeTruthy();
      expect(screen.getByText('Caio')).toBeTruthy();
      expect(screen.getByText('Duda')).toBeTruthy();
    });

    // Scoreboard must start zeroed on app reopen
    expect(screen.queryByText('PLACAR DA SESSÃO')).toBeNull();
  });

  it('creates, validates, edits, deletes, and persists user-added pairs directly in the unified word bank alongside read-only built-in pairs', async () => {
    const store = createMemoryKeyValueStore();
    const firstMount = render(<ArrodeioApp wordPairs={TEST_WORD_PAIRS} store={store} />);

    // Open word management screen from Home: bank is hidden by default to avoid spoilers
    fireEvent.press(screen.getByText('📚 Palavras'));

    expect(screen.queryByText(/Meus Pares/i)).toBeNull();
    expect(screen.queryByText(/baralho oficial/i)).toBeNull();
    expect(screen.getByText('Ver banco de palavras (1)')).toBeTruthy();
    expect(screen.queryByText('Café × Chá')).toBeNull();

    // Validation: empty words
    fireEvent.press(screen.getByText('+ Adicionar Par'));
    await waitFor(() => {
      expect(screen.getByText('Preencha as duas palavras do par.')).toBeTruthy();
    });

    // Validation: identical words after normalization
    fireEvent.changeText(screen.getByLabelText('Primeira palavra'), 'Cuscuz');
    fireEvent.changeText(screen.getByLabelText('Segunda palavra'), 'cuscuz');
    fireEvent.press(screen.getByText('+ Adicionar Par'));
    await waitFor(() => {
      expect(
        screen.getByText('As duas palavras do par precisam ser diferentes.'),
      ).toBeTruthy();
    });

    // Validation: duplicate of built-in pair (order-insensitive)
    fireEvent.changeText(screen.getByLabelText('Primeira palavra'), 'cha');
    fireEvent.changeText(screen.getByLabelText('Segunda palavra'), 'CAFE');
    fireEvent.press(screen.getByText('+ Adicionar Par'));
    await waitFor(() => {
      expect(screen.getByText('Este par de palavras já existe.')).toBeTruthy();
    });

    // Create a valid pair -> added directly while keeping the bank hidden until toggled
    fireEvent.changeText(screen.getByLabelText('Primeira palavra'), 'Cuscuz');
    fireEvent.changeText(screen.getByLabelText('Segunda palavra'), 'Tapioca');
    fireEvent.press(screen.getByText('+ Adicionar Par'));
    await waitFor(() => {
      expect(
        screen.getByText('Par adicionado ao banco de palavras!'),
      ).toBeTruthy();
      expect(screen.getByText('Ver banco de palavras (2)')).toBeTruthy();
    });
    expect(screen.queryByText('Café × Chá')).toBeNull();

    // Reveal the word bank: shows user-added pair (editable) + built-in pair (read-only)
    fireEvent.press(screen.getByText('Ver banco de palavras (2)'));
    expect(screen.getByText('Esconder banco de palavras (2)')).toBeTruthy();
    expect(screen.getByText('Cuscuz × Tapioca')).toBeTruthy();
    expect(screen.getByText('Café × Chá')).toBeTruthy();
    expect(screen.queryByLabelText('Editar par Café e Chá')).toBeNull();
    expect(screen.queryByLabelText('Excluir par Café e Chá')).toBeNull();

    // Edit the user-added pair
    fireEvent.press(screen.getByLabelText('Editar par Cuscuz e Tapioca'));
    fireEvent.changeText(screen.getByLabelText('Segunda palavra'), 'Pamonha');
    fireEvent.press(screen.getByText('Salvar alteração'));
    await waitFor(() => {
      expect(screen.getByText('Cuscuz × Pamonha')).toBeTruthy();
      expect(screen.queryByText('Cuscuz × Tapioca')).toBeNull();
    });

    // Hide the word bank again
    fireEvent.press(screen.getByText('Esconder banco de palavras (2)'));
    expect(screen.queryByText('Cuscuz × Pamonha')).toBeNull();

    // Reopen app and confirm persistence (starts hidden again)
    firstMount.unmount();
    render(<ArrodeioApp wordPairs={TEST_WORD_PAIRS} store={store} />);
    fireEvent.press(screen.getByText('📚 Palavras'));
    await waitFor(() => {
      expect(screen.getByText('Ver banco de palavras (2)')).toBeTruthy();
    });
    fireEvent.press(screen.getByText('Ver banco de palavras (2)'));
    expect(screen.getByText('Cuscuz × Pamonha')).toBeTruthy();
    expect(screen.getByText('Café × Chá')).toBeTruthy();

    // Delete the user-added pair
    fireEvent.press(screen.getByLabelText('Excluir par Cuscuz e Pamonha'));
    await waitFor(() => {
      expect(screen.getByText('Esconder banco de palavras (1)')).toBeTruthy();
      expect(screen.queryByText('Cuscuz × Pamonha')).toBeNull();
    });
  });

  it('draws user-added pairs directly from the unified bank during matches while preserving setup draft names', async () => {
    const store = createMemoryKeyValueStore();
    // 0.9 picks index 1 (the newly added pair ['Cuscuz', 'Tapioca']) from the unified pool [Café/Chá, Cuscuz/Tapioca]
    const random = createSequenceRandomSource([0.9, 0.0, 0.99, 0.99, 0.0]);

    renderInSetup({ random, store });

    // No deck/category selector on Nova Sessão
    expect(screen.queryByText('BARALHO DE PALAVRAS')).toBeNull();
    expect(screen.queryByText(/Meus Pares/i)).toBeNull();

    // Enter player names BEFORE navigating back to Home and Palavras
    addPlayers(['Ana', 'Beto', 'Caio']);
    expect(screen.getByText('3/16')).toBeTruthy();
    expect(screen.getByText('CIVIS: 2')).toBeTruthy();

    // Add a pair via Home -> Palavras and return to setup
    fireEvent.press(screen.getByText('← Início'));
    fireEvent.press(screen.getByText('📚 Palavras'));
    fireEvent.changeText(screen.getByLabelText('Primeira palavra'), 'Cuscuz');
    fireEvent.changeText(screen.getByLabelText('Segunda palavra'), 'Tapioca');
    fireEvent.press(screen.getByText('+ Adicionar Par'));
    await waitFor(() => {
      expect(screen.getByText('Ver banco de palavras (2)')).toBeTruthy();
    });
    fireEvent.press(screen.getByText('← Início'));
    openNewSession();

    // Entered names must be preserved after returning from Palavras
    expect(screen.getByText('Ana')).toBeTruthy();
    expect(screen.getByText('Beto')).toBeTruthy();
    expect(screen.getByText('Caio')).toBeTruthy();

    fireEvent.press(screen.getByText('Começar Partida!'));

    // First player receives word from the newly added pair ('Cuscuz') directly from the unified bank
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
    addPlayers(['Ana', 'Beto', 'Caio']);
    fireEvent.press(screen.getByText('Começar Partida!'));
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Café')).toBeTruthy();

    // Abandon and reopen app (new session) -> persisted history excludes pair-1
    fireEvent.press(screen.getByText('Sair'));
    fireEvent.press(screen.getByText('Abandonar'));
    firstMount.unmount();

    const secondMount = renderInSetup({ random, wordPairs: twoPairs, store });
    await waitFor(() => {
      expect(screen.getByText('Ana')).toBeTruthy();
    });

    // Match 2 draws pair-2 ('Praia') without repeating pair-1
    fireEvent.press(screen.getByText('Começar Partida!'));
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Praia')).toBeTruthy();

    // Abandon and start Match 3 -> both pairs used -> auto-resets and draws pair-1 ('Café') again
    fireEvent.press(screen.getByText('Sair'));
    fireEvent.press(screen.getByText('Abandonar'));
    fireEvent.press(screen.getByText('Começar Partida!'));
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Café')).toBeTruthy();

    // Abandon, open word management screen via Home, and manually reset history
    fireEvent.press(screen.getByText('Sair'));
    fireEvent.press(screen.getByText('Abandonar'));
    fireEvent.press(screen.getByText('← Início'));
    fireEvent.press(screen.getByText('📚 Palavras'));

    expect(screen.getByText('Usados no histórico: 1/2')).toBeTruthy();
    fireEvent.press(screen.getByText('Ver banco de palavras (2)'));
    expect(screen.getByText('USADO')).toBeTruthy();
    expect(screen.getByText('LIVRE')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Reiniciar histórico'));
    await waitFor(() => {
      expect(screen.getByText('Usados no histórico: 0/2')).toBeTruthy();
      expect(screen.getByText('Histórico reiniciado.')).toBeTruthy();
      expect(screen.getAllByText('LIVRE')).toHaveLength(2);
    });

    secondMount.unmount();
  });

  it('opens and closes full-screen Como jogar from Home with all rules while preserving setup draft names', () => {
    renderInSetup();

    addPlayers(['Ana']);
    fireEvent.press(screen.getByText('← Início'));
    fireEvent.press(screen.getByText('❓ Como jogar'));

    expect(screen.getByText('COMO JOGAR')).toBeTruthy();
    expect(screen.getByText('1. PASSA-CELULAR E PAPÉIS')).toBeTruthy();
    expect(screen.getByText('2. DICAS, VOTAÇÃO E EMPATE')).toBeTruthy();
    expect(screen.getByText('3. VITÓRIA, PALPITE E PLACAR')).toBeTruthy();
    expect(screen.queryByText('Voltar pra partida')).toBeNull();

    // Roles
    expect(screen.getByText(/Civil \(\+2 pts\)/)).toBeTruthy();
    expect(screen.getByText(/Desenrolado \(\+10 pts\)/)).toBeTruthy();
    expect(screen.getByText(/Aluado \(\+6 pts\)/)).toBeTruthy();

    // Round order & Aluado 1st round rule
    expect(screen.getByText(/nunca começa a 1ª Rodada/i)).toBeTruthy();

    // Open voting & tie-breaker rule
    expect(screen.getByText(/segundo turno/i)).toBeTruthy();

    // Aluado guess & Victory conditions including 1 Desenrolado × 1 Aluado duel
    expect(screen.getAllByText(/Palpite do Aluado/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/1 Desenrolado × 1 Aluado/)).toBeTruthy();

    // Return to Home via ← Início
    fireEvent.press(screen.getByText('← Início'));

    expect(screen.queryByText(/nunca começa a 1ª Rodada/i)).toBeNull();
    openNewSession();
    expect(screen.getByText('Ana')).toBeTruthy();
  });

  it('opens and closes compact Como jogar modal during reveal, round, and Palpite do Aluado without losing state or leaking secrets', () => {
    // 5 players: [civil, civil, civil, desenrolado, aluado]
    // 0.99 keeps roles in order: Ana/Beto/Caio=Civil, Duda=Desenrolado, Eva=Aluado
    const random = createSequenceRandomSource([
      0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.0,
    ]);
    renderInSetup({ random });

    const names = ['Ana', 'Beto', 'Caio', 'Duda', 'Eva'];
    addPlayers(names);

    fireEvent.press(screen.getByText('Começar Partida!'));

    // 1. During word reveal (before Ana reveals her word)
    expect(screen.getByText('PASSE O CELULAR PARA')).toBeTruthy();
    expect(screen.getAllByText('Ana').length).toBeGreaterThanOrEqual(1);
    fireEvent.press(screen.getByRole('button', { name: '❓ Ajuda' }));
    expect(screen.getByText('COMO JOGAR')).toBeTruthy();
    expect(screen.getByText('Voltar pra partida')).toBeTruthy();
    expect(screen.queryByText('← Início')).toBeNull();
    expect(screen.queryByText('← Voltar')).toBeNull();
    fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));

    expect(screen.getByText('PASSE O CELULAR PARA')).toBeTruthy();
    expect(screen.getAllByText('Ana').length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText('Café')).toBeNull();

    // Finish reveal for all 5 players
    completeWordReveal(names.length);

    // 2. During active Round 1
    expect(screen.getByText('RODADA 01')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: '❓ Ajuda' }));
    expect(screen.getByText('Voltar pra partida')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Voltar pra partida' }));

    expect(screen.getByText('RODADA 01')).toBeTruthy();
    expect(screen.getByLabelText('Eliminar Eva')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();

    // 3. During Palpite do Aluado (eliminate Eva, type partial guess, open/close Como jogar)
    fireEvent.press(screen.getByLabelText('Eliminar Eva'));
    fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));
    fireEvent.press(screen.getByText('Ir para o Palpite do Aluado →'));
    expect(screen.getByText('PALPITE DO ALUADO')).toBeTruthy();

    fireEvent.changeText(screen.getByLabelText('Palpite do Aluado'), 'Caf');
    fireEvent.press(screen.getByRole('button', { name: '❓ Ajuda' }));
    expect(screen.getByText('Voltar pra partida')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));

    expect(screen.getByText('PALPITE DO ALUADO')).toBeTruthy();
    expect(screen.getByDisplayValue('Caf')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();

    // Pressing Sair opens abandon modal and canceling preserves typed guess
    fireEvent.press(screen.getByRole('button', { name: 'Sair' }));
    expect(screen.getByText('Abandonar partida?')).toBeTruthy();
    fireEvent.press(screen.getByText('Continuar'));
    expect(screen.getByDisplayValue('Caf')).toBeTruthy();
  });

  it('guides each player through secret word reveal (neutral, Aluado, help, and abandon)', () => {
    // 5 players: Ana/Beto/Caio=Civil ('Café'), Duda=Desenrolado ('Chá'), Eva=Aluado (no word)
    const random = createSequenceRandomSource([
      0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.0,
    ]);
    renderInSetup({ random });
    addPlayers(['Ana', 'Beto', 'Caio', 'Duda', 'Eva']);
    fireEvent.press(screen.getByText('Começar Partida!'));

    // Player 1 (Civil): intermediate pass screen (no re-view button during initial reveal)
    expect(screen.getByText('JOGADOR 1/5')).toBeTruthy();
    expect(screen.getByText('PASSE O CELULAR PARA')).toBeTruthy();
    expect(screen.getAllByText('Ana').length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/Rever minha palavra/i)).toBeNull();
    expect(screen.getByRole('button', { name: '❓ Ajuda' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sair' })).toBeTruthy();

    // Reveal Civil word (neutral card, no role leak, updated re-view reminder)
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('SUA PALAVRA SECRETA')).toBeTruthy();
    expect(screen.getByText('Café')).toBeTruthy();
    expect(
      screen.getByText(
        'Memorize sua palavra — se esquecer, dá para consultar de novo na rodada.',
      ),
    ).toBeTruthy();
    expect(screen.queryByText(/Rever minha palavra/i)).toBeNull();
    expect(screen.queryByText('CIVIL')).toBeNull();
    expect(screen.queryByText('DESENROLADO')).toBeNull();
    expect(screen.queryByText('VOCÊ É O ALUADO!')).toBeNull();

    // Opening ❓ Ajuda while revealed preserves the revealed state
    fireEvent.press(screen.getByRole('button', { name: '❓ Ajuda' }));
    expect(screen.getByText('Voltar pra partida')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));
    expect(screen.getByText('Café')).toBeTruthy();
    expect(screen.getByText('JOGADOR 1/5')).toBeTruthy();

    fireEvent.press(screen.getByText('Esconder e passar →'));

    // Advance players 2 and 3 (Civis)
    for (let i = 0; i < 2; i += 1) {
      fireEvent.press(screen.getByText('Ver minha palavra'));
      fireEvent.press(screen.getByText('Esconder e passar →'));
    }

    // Player 4 (Desenrolado): neutral card with Desenrolado word, no role leak
    expect(screen.getByText('JOGADOR 4/5')).toBeTruthy();
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Chá')).toBeTruthy();
    expect(screen.queryByText('CIVIL')).toBeNull();
    expect(screen.queryByText('DESENROLADO')).toBeNull();
    fireEvent.press(screen.getByText('Esconder e passar →'));

    // Player 5 (Aluado): dark card with VOCÊ É O ALUADO! and Sem palavra!
    expect(screen.getByText('JOGADOR 5/5')).toBeTruthy();
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('VOCÊ É O ALUADO!')).toBeTruthy();
    expect(screen.getByText('Sem palavra!')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();
    expect(screen.queryByText('Chá')).toBeNull();

    // Pressing Sair opens confirmation; canceling preserves Aluado reveal state
    fireEvent.press(screen.getByRole('button', { name: 'Sair' }));
    expect(screen.getByText('Abandonar partida?')).toBeTruthy();
    fireEvent.press(screen.getByText('Continuar'));
    expect(screen.getByText('VOCÊ É O ALUADO!')).toBeTruthy();
    expect(screen.getByText('Sem palavra!')).toBeTruthy();

    // Last player button starts Round 1
    fireEvent.press(screen.getByText('Esconder e começar Rodada 1 →'));
    expect(screen.getByText('RODADA 01')).toBeTruthy();
  });

  it('allows alive players (Civil, Desenrolado, Aluado) to privately re-view their word or role during a Round', () => {
    // 5 players: Ana/Beto/Caio=Civil ('Café'), Duda=Desenrolado ('Chá'), Eva=Aluado
    startFivePlayerMatchInRound([0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.0]);

    expect(screen.getByText('RODADA 01')).toBeTruthy();
    expect(screen.getByText('COMEÇA A DICA')).toBeTruthy();
    expect(screen.getByText('Quem a galera decidiu eliminar?')).toBeTruthy();

    // Open dedicated re-view selection flow and cancel back to RoundScreen
    fireEvent.press(screen.getByText('Rever minha palavra'));
    expect(screen.queryByText('Quem a galera decidiu eliminar?')).toBeNull();
    expect(screen.getByText('RODADA 01')).toBeTruthy();
    expect(screen.getByText('Voltar para a rodada')).toBeTruthy();
    fireEvent.press(screen.getByText('Voltar para a rodada'));
    expect(screen.getByText('COMEÇA A DICA')).toBeTruthy();
    expect(screen.getAllByText('Ana').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Quem a galera decidiu eliminar?')).toBeTruthy();

    // Pick wrong player by mistake, then go back from privacy screen without revealing
    fireEvent.press(screen.getByText('Rever minha palavra'));
    fireEvent.press(screen.getByLabelText('Rever palavra de Beto'));
    expect(screen.getByText(/Só Beto pode olhar a tela agora/i)).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();
    fireEvent.press(screen.getByText('Voltar'));
    expect(screen.getByText('Voltar para a rodada')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();

    // Civil (Ana) re-views secret word without leaking role, then returns directly to RoundScreen
    fireEvent.press(screen.getByLabelText('Rever palavra de Ana'));
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('SUA PALAVRA SECRETA')).toBeTruthy();
    expect(screen.getByText('Café')).toBeTruthy();
    expect(screen.queryByText('CIVIL')).toBeNull();
    expect(screen.queryByText('DESENROLADO')).toBeNull();
    expect(screen.queryByText('VOCÊ É O ALUADO!')).toBeNull();
    fireEvent.press(screen.getByText('Esconder e voltar'));
    expect(screen.getByText('RODADA 01')).toBeTruthy();
    expect(screen.getByText('COMEÇA A DICA')).toBeTruthy();
    expect(screen.getAllByText('Ana').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Quem a galera decidiu eliminar?')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();

    // Desenrolado (Duda) re-views secret word without leaking role
    fireEvent.press(screen.getByText('Rever minha palavra'));
    fireEvent.press(screen.getByLabelText('Rever palavra de Duda'));
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('SUA PALAVRA SECRETA')).toBeTruthy();
    expect(screen.getByText('Chá')).toBeTruthy();
    expect(screen.queryByText('CIVIL')).toBeNull();
    expect(screen.queryByText('DESENROLADO')).toBeNull();
    fireEvent.press(screen.getByText('Esconder e voltar'));
    expect(screen.getByText('Quem a galera decidiu eliminar?')).toBeTruthy();
    expect(screen.queryByText('Chá')).toBeNull();

    // Aluado (Eva) re-views dark Aluado card
    fireEvent.press(screen.getByText('Rever minha palavra'));
    fireEvent.press(screen.getByLabelText('Rever palavra de Eva'));
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('VOCÊ É O ALUADO!')).toBeTruthy();
    expect(screen.getByText('Sem palavra!')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();
    expect(screen.queryByText('Chá')).toBeNull();
    fireEvent.press(screen.getByText('Esconder e voltar'));
    expect(screen.getByText('RODADA 01')).toBeTruthy();
    expect(screen.getByText('Quem a galera decidiu eliminar?')).toBeTruthy();
    expect(screen.queryByText('VOCÊ É O ALUADO!')).toBeNull();
  });

  it('lists only alive players after elimination, allows repeated re-views, and supports Ajuda and Sair during re-view', () => {
    // 5 players: Ana/Beto/Caio=Civil ('Café'), Duda=Desenrolado ('Chá'), Eva=Aluado
    startFivePlayerMatchInRound([0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.0, 0.0]);

    // Eliminate Ana (Civil) -> move to Round 2
    fireEvent.press(screen.getByLabelText('Eliminar Ana'));
    fireEvent.press(screen.getByText('Eliminar'));
    fireEvent.press(screen.getByText('Continuar'));

    expect(screen.getByText('RODADA 02')).toBeTruthy();

    // Open re-view: Ana (eliminated) must NOT appear; remaining 4 alive players appear
    fireEvent.press(screen.getByText('Rever minha palavra'));
    expect(screen.queryByLabelText('Rever palavra de Ana')).toBeNull();
    expect(screen.getByLabelText('Rever palavra de Beto')).toBeTruthy();
    expect(screen.getByLabelText('Rever palavra de Caio')).toBeTruthy();
    expect(screen.getByLabelText('Rever palavra de Duda')).toBeTruthy();
    expect(screen.getByLabelText('Rever palavra de Eva')).toBeTruthy();

    // Beto re-views once
    fireEvent.press(screen.getByLabelText('Rever palavra de Beto'));
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Café')).toBeTruthy();
    fireEvent.press(screen.getByText('Esconder e voltar'));
    expect(screen.getByText('RODADA 02')).toBeTruthy();

    // Beto re-views a second time freely, opens ❓ Ajuda while revealed, then cancels Sair
    fireEvent.press(screen.getByText('Rever minha palavra'));
    fireEvent.press(screen.getByLabelText('Rever palavra de Beto'));
    fireEvent.press(screen.getByText('Ver minha palavra'));
    expect(screen.getByText('Café')).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: '❓ Ajuda' }));
    expect(screen.getByText('Voltar pra partida')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));
    expect(screen.getByText('Café')).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Sair' }));
    expect(screen.getByText('Abandonar partida?')).toBeTruthy();
    fireEvent.press(screen.getByText('Continuar'));
    expect(screen.getByText('Café')).toBeTruthy();

    // Confirming Sair abandons the match cleanly back to setup
    fireEvent.press(screen.getByRole('button', { name: 'Sair' }));
    fireEvent.press(screen.getByText('Abandonar'));
    expect(screen.getByText('NOVA SESSÃO')).toBeTruthy();
    expect(screen.queryByText('Café')).toBeNull();
  });

  it('controls whether the Aluado can start Round 1 via setup checkbox and persists the preference', async () => {
    const store = createMemoryKeyValueStore();
    // 5 players: Ana/Beto/Caio=Civil, Duda=Desenrolado, Eva=Aluado (with 0.99 shuffle).
    // Round 1 starter draw uses 0.99:
    // - when unchecked (4 eligible starters): index 3 -> 'Duda'
    // - when checked (5 eligible starters): index 4 -> 'Eva' (Aluado)
    const random = createSequenceRandomSource([
      0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.99,
      0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.99,
    ]);

    const firstMount = renderInSetup({ random, store });
    addPlayers(['Ana', 'Beto', 'Caio', 'Duda', 'Eva']);

    const checkbox = screen.getByRole('checkbox', {
      name: 'Aluado pode começar a 1ª rodada',
    });
    expect(checkbox.props.accessibilityState).toEqual({ checked: false });

    // Match 1 with option unchecked -> Duda starts Round 1, never Eva (Aluado)
    fireEvent.press(screen.getByText('Começar Partida!'));
    completeWordReveal(5);
    expect(screen.getByText('RODADA 01')).toBeTruthy();
    expect(screen.getAllByText('Duda')).toHaveLength(2);
    expect(screen.getAllByText('Eva')).toHaveLength(1);

    // Abandon back to setup, enable the option, and start Match 2 -> Eva (Aluado) starts Round 1
    fireEvent.press(screen.getByRole('button', { name: 'Sair' }));
    fireEvent.press(screen.getByText('Abandonar'));

    fireEvent.press(
      screen.getByRole('checkbox', {
        name: 'Aluado pode começar a 1ª rodada',
      }),
    );
    expect(
      screen.getByRole('checkbox', {
        name: 'Aluado pode começar a 1ª rodada',
      }).props.accessibilityState,
    ).toEqual({ checked: true });

    fireEvent.press(screen.getByText('Começar Partida!'));
    completeWordReveal(5);
    expect(screen.getByText('RODADA 01')).toBeTruthy();
    expect(screen.getAllByText('Eva')).toHaveLength(2);
    expect(screen.getAllByText('Duda')).toHaveLength(1);

    // Reopen app -> persisted preference stays checked
    firstMount.unmount();
    render(<ArrodeioApp wordPairs={TEST_WORD_PAIRS} store={store} />);
    openNewSession();

    await waitFor(() => {
      expect(
        screen.getByRole('checkbox', {
          name: 'Aluado pode começar a 1ª rodada',
        }).props.accessibilityState,
      ).toEqual({ checked: true });
    });
  });
});

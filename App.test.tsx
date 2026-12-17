import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { ArrodeioApp } from './App';
import { createSequenceRandomSource } from './src/boundaries/randomSource';
import type { WordPair } from './src/game/types';

const TEST_WORD_PAIRS: readonly WordPair[] = [
  { id: 'test-1', words: ['Café', 'Chá'] },
];

describe('ArrodeioApp — fluxo completo de Partida (Civis vs. Gaiatos)', () => {
  it('blocks starting with empty or duplicate names', () => {
    render(<ArrodeioApp wordPairs={TEST_WORD_PAIRS} />);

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
    // pair index=0 ('Café', 'Chá'), swapSides=false (civil='Café', gaiato='Chá')
    // shuffle roles [civil, civil, civil, gaiato] with 0.99 keeps gaiato at index 3 ('Duda')
    // round 1 starter: 0.0 -> 'Ana', round 2 starter: 0.0 -> 'Beto'
    const random = createSequenceRandomSource([0.0, 0.0, 0.99, 0.99, 0.99, 0.0, 0.0]);

    render(<ArrodeioApp random={random} wordPairs={TEST_WORD_PAIRS} />);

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
      expect(screen.queryByText('Gaiato')).toBeNull();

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

    // Confirm eliminating Duda (Gaiato) -> Civis win!
    fireEvent.press(screen.getByLabelText('Eliminar Duda'));
    fireEvent.press(screen.getByRole('button', { name: 'Confirmar eliminação' }));

    expect(screen.getByText('Vitória dos Civis!')).toBeTruthy();
    expect(screen.getByText('Todos os Gaiatos foram eliminados.')).toBeTruthy();
    expect(screen.getByText('Café')).toBeTruthy();
    expect(screen.getByText('Chá')).toBeTruthy();
    expect(screen.getAllByText('Civil')).toHaveLength(3);
    expect(screen.getAllByText('Gaiato')).toHaveLength(1);
  });

  it('plays a complete 3-player match ending in Gaiatos victory and returns to setup', () => {
    // 3 players: [civil, civil, gaiato] with 0.99 keeps gaiato at index 2 ('Caio')
    const random = createSequenceRandomSource([0.0, 0.0, 0.99, 0.99, 0.0]);

    render(<ArrodeioApp random={random} wordPairs={TEST_WORD_PAIRS} />);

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

    // Eliminate Ana (Civil) -> 1 Civil + 1 Gaiato remain -> Gaiatos win!
    fireEvent.press(screen.getByLabelText('Eliminar Ana'));
    fireEvent.press(screen.getByRole('button', { name: 'Confirmar eliminação' }));

    expect(screen.getByText('Vitória dos Gaiatos!')).toBeTruthy();
    expect(
      screen.getByText('Restou no máximo 1 Civil vivo na roda.'),
    ).toBeTruthy();
    expect(screen.getByText('Café')).toBeTruthy();
    expect(screen.getByText('Chá')).toBeTruthy();

    fireEvent.press(screen.getByText('Nova partida'));
    expect(screen.getByDisplayValue('Ana')).toBeTruthy();
    expect(screen.getByDisplayValue('Beto')).toBeTruthy();
    expect(screen.getByDisplayValue('Caio')).toBeTruthy();
  });
});

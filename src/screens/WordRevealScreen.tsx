import React from 'react';
import { StyleSheet, View } from 'react-native';
import { MatchTopBar } from '../components/MatchTopBar';
import { PrimaryButton } from '../components/PrimaryButton';
import { SecretRevealCard } from '../components/SecretRevealCard';
import type { MatchPlayer } from '../game/types';
import { theme } from '../theme/theme';

interface WordRevealScreenProps {
  readonly player: MatchPlayer;
  readonly playerNumber: number;
  readonly totalPlayers: number;
  readonly isWordVisible: boolean;
  readonly onRevealWord: () => void;
  readonly onHideAndAdvance: () => void;
  readonly onOpenHowToPlay: () => void;
  readonly onAbandonMatch: () => void;
}

export function WordRevealScreen({
  player,
  playerNumber,
  totalPlayers,
  isWordVisible,
  onRevealWord,
  onHideAndAdvance,
  onOpenHowToPlay,
  onAbandonMatch,
}: WordRevealScreenProps) {
  const isLastPlayer = playerNumber === totalPlayers;

  return (
    <View style={styles.screen}>
      <MatchTopBar
        badgeLabel={`JOGADOR ${playerNumber}/${totalPlayers}`}
        badgeBackgroundColor={theme.colors.surface}
        badgeTextColor={theme.colors.ink}
        onOpenHowToPlay={onOpenHowToPlay}
        onAbandonMatch={onAbandonMatch}
      />

      <View style={styles.body}>
        <View style={styles.cardArea}>
          <SecretRevealCard
            player={player}
            isWordVisible={isWordVisible}
            instructionLabel="PASSE O CELULAR PARA"
            wordHelperText="Memorize sua palavra — se esquecer, dá para consultar de novo na rodada."
          />
        </View>

        <PrimaryButton
          label={
            !isWordVisible
              ? 'Ver minha palavra'
              : isLastPlayer
                ? 'Esconder e começar Rodada 1 →'
                : 'Esconder e passar →'
          }
          tone={!isWordVisible ? 'barro' : 'sol'}
          onPress={!isWordVisible ? onRevealWord : onHideAndAdvance}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  body: {
    flex: 1,
    padding: theme.spacing.md,
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  cardArea: {
    flex: 1,
    justifyContent: 'center',
  },
});

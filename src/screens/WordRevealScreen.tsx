import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { MatchPlayer } from '../game/types';
import { theme } from '../theme/theme';

interface WordRevealScreenProps {
  readonly player: MatchPlayer;
  readonly playerNumber: number;
  readonly totalPlayers: number;
  readonly isWordVisible: boolean;
  readonly onRevealWord: () => void;
  readonly onHideAndAdvance: () => void;
}

export function WordRevealScreen({
  player,
  playerNumber,
  totalPlayers,
  isWordVisible,
  onRevealWord,
  onHideAndAdvance,
}: WordRevealScreenProps) {
  const isLastPlayer = playerNumber === totalPlayers;

  return (
    <View style={styles.container}>
      <Text style={styles.progress}>
        Entrega secreta • Jogador {playerNumber} de {totalPlayers}
      </Text>

      <View style={styles.card}>
        {!isWordVisible ? (
          <>
            <Text style={styles.instructionLabel}>Passe o celular para</Text>
            <Text style={styles.playerName}>{player.name}</Text>
            <Text style={styles.helperText}>
              Garanta que ninguém mais esteja olhando para a tela antes de revelar.
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.instructionLabel}>Sua palavra secreta, {player.name}:</Text>
            <Text style={styles.secretWord}>{player.word}</Text>
            <Text style={styles.helperText}>
              Memorize a palavra e esconda antes de passar o celular. Não será possível consultá-la depois.
            </Text>
          </>
        )}
      </View>

      {!isWordVisible ? (
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.primaryButtonPressed,
          ]}
          onPress={onRevealWord}
          accessibilityRole="button"
        >
          <Text style={styles.primaryButtonText}>Ver minha palavra</Text>
        </Pressable>
      ) : (
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.primaryButtonPressed,
          ]}
          onPress={onHideAndAdvance}
          accessibilityRole="button"
        >
          <Text style={styles.primaryButtonText}>
            {isLastPlayer ? 'Esconder e começar partida' : 'Esconder e passar'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.lg,
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background,
  },
  progress: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  instructionLabel: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  playerName: {
    fontSize: theme.fontSize.hero,
    fontWeight: '800',
    color: theme.colors.text,
    textAlign: 'center',
  },
  secretWord: {
    fontSize: 38,
    fontWeight: '900',
    color: theme.colors.primary,
    textAlign: 'center',
    paddingVertical: theme.spacing.sm,
  },
  helperText: {
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  primaryButton: {
    minHeight: 60,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  primaryButtonPressed: {
    backgroundColor: theme.colors.primaryPressed,
  },
  primaryButtonText: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.primaryText,
  },
});

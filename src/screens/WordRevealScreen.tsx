import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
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
        ) : player.role === 'aluado' ? (
          <>
            <View style={styles.aluadoBadge}>
              <Text style={styles.aluadoBadgeText}>Aluado</Text>
            </View>
            <Text style={styles.aluadoTitle}>Você é o Aluado!</Text>
            <Text style={styles.aluadoSubtitle}>
              Você não recebeu palavra.
            </Text>
            <Text style={styles.helperText}>
              Ouça as dicas dos outros jogadores para disfarçar e descobrir a
              palavra dos Civis. Esconda antes de passar o celular.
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

      <PrimaryButton
        label={
          !isWordVisible
            ? 'Ver minha palavra'
            : isLastPlayer
              ? 'Esconder e começar partida'
              : 'Esconder e passar'
        }
        onPress={!isWordVisible ? onRevealWord : onHideAndAdvance}
      />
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
  aluadoBadge: {
    backgroundColor: theme.colors.aluadoBadgeBg,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.pill,
  },
  aluadoBadgeText: {
    fontSize: theme.fontSize.body,
    fontWeight: '800',
    color: theme.colors.aluadoBadgeText,
  },
  aluadoTitle: {
    fontSize: theme.fontSize.title,
    fontWeight: '900',
    color: theme.colors.aluadoBadgeText,
    textAlign: 'center',
  },
  aluadoSubtitle: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
  },
  helperText: {
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
});

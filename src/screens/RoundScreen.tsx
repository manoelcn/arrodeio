import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ROLE_LABEL } from '../game/labels';
import type { AluadoGuessRecord, MatchPlayer } from '../game/types';
import { theme } from '../theme/theme';

interface RoundScreenProps {
  readonly roundNumber: number;
  readonly startingPlayer: MatchPlayer;
  readonly alivePlayers: readonly MatchPlayer[];
  readonly lastEliminatedPlayer: MatchPlayer | null;
  readonly lastRoundWasTie: boolean;
  readonly lastAluadoGuess: AluadoGuessRecord | null;
  readonly onEliminatePlayer: (playerId: string) => void;
  readonly onRecordTie: () => void;
}

export function RoundScreen({
  roundNumber,
  startingPlayer,
  alivePlayers,
  lastEliminatedPlayer,
  lastRoundWasTie,
  lastAluadoGuess,
  onEliminatePlayer,
  onRecordTie,
}: RoundScreenProps) {
  const [pendingPlayer, setPendingPlayer] = useState<MatchPlayer | null>(null);

  const handleConfirmElimination = () => {
    if (!pendingPlayer) {
      return;
    }
    const playerId = pendingPlayer.id;
    setPendingPlayer(null);
    onEliminatePlayer(playerId);
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.roundTitle}>Rodada {roundNumber}</Text>

        <View style={styles.starterCard}>
          <Text style={styles.starterLabel}>Quem começa a dar a dica</Text>
          <Text style={styles.starterName}>{startingPlayer.name}</Text>
          <Text style={styles.starterHint}>
            Cada jogador vivo dá uma dica curta no sentido horário.
          </Text>
        </View>

        {lastEliminatedPlayer ? (
          <View style={styles.eliminatedBanner}>
            <Text style={styles.eliminatedTitle}>Última eliminação</Text>
            <Text style={styles.eliminatedText}>
              {lastEliminatedPlayer.name} saiu da partida — Papel:{' '}
              {ROLE_LABEL[lastEliminatedPlayer.role]}
            </Text>
            {lastAluadoGuess && !lastAluadoGuess.correct ? (
              <Text style={styles.missedGuessText}>
                Palpite de {lastAluadoGuess.playerName} (&ldquo;
                {lastAluadoGuess.guess}&rdquo;) incorreto — a partida continua!
              </Text>
            ) : null}
          </View>
        ) : lastRoundWasTie ? (
          <View style={styles.eliminatedBanner}>
            <Text style={styles.eliminatedTitle}>Última rodada</Text>
            <Text style={styles.eliminatedText}>
              Empate na votação — ninguém saiu.
            </Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Jogadores vivos</Text>
          <Text style={styles.sectionSubtitle}>
            Toque em quem o grupo decidiu eliminar na votação aberta:
          </Text>

          <View style={styles.playerList}>
            {alivePlayers.map((player) => (
              <Pressable
                key={player.id}
                style={({ pressed }) => [
                  styles.playerCard,
                  pressed && styles.playerCardPressed,
                ]}
                onPress={() => setPendingPlayer(player)}
                accessibilityRole="button"
                accessibilityLabel={`Eliminar ${player.name}`}
              >
                <Text style={styles.playerName}>{player.name}</Text>
                <Text style={styles.eliminateTag}>Eliminar</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.tieCard}>
          <Text style={styles.tieHint}>
            Em caso de empate, façam um segundo turno rápido apenas entre os
            empatados. Se o empate continuar, ninguém sai.
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.tieButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={onRecordTie}
            accessibilityRole="button"
          >
            <Text style={styles.tieButtonText}>Empate — ninguém saiu</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        visible={pendingPlayer !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPendingPlayer(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Confirmar eliminação</Text>
            <Text style={styles.modalBody}>
              Tem certeza que deseja eliminar {pendingPlayer?.name} e revelar seu papel?
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.cancelButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={() => setPendingPlayer(null)}
                accessibilityRole="button"
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.confirmButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={handleConfirmElimination}
                accessibilityRole="button"
              >
                <Text style={styles.confirmButtonText}>Confirmar eliminação</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flexGrow: 1,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  roundTitle: {
    fontSize: theme.fontSize.title,
    fontWeight: '800',
    color: theme.colors.text,
    marginTop: theme.spacing.sm,
  },
  starterCard: {
    backgroundColor: theme.colors.accentBg,
    borderColor: theme.colors.accentBorder,
    borderWidth: 1.5,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.xs,
  },
  starterLabel: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.textSecondary,
  },
  starterName: {
    fontSize: theme.fontSize.hero,
    fontWeight: '900',
    color: theme.colors.primary,
  },
  starterHint: {
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
    lineHeight: 23,
  },
  eliminatedBanner: {
    backgroundColor: theme.colors.surfaceMuted,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  eliminatedTitle: {
    fontSize: theme.fontSize.caption,
    fontWeight: '700',
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
  },
  eliminatedText: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.text,
  },
  missedGuessText: {
    fontSize: theme.fontSize.body,
    fontWeight: '600',
    color: theme.colors.aluadoBadgeText,
  },
  section: {
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.text,
  },
  sectionSubtitle: {
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
  },
  playerList: {
    gap: theme.spacing.sm,
  },
  playerCard: {
    minHeight: 60,
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  playerCardPressed: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  playerName: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '700',
    color: theme.colors.text,
  },
  eliminateTag: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.danger,
  },
  tieCard: {
    backgroundColor: theme.colors.surfaceMuted,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  tieHint: {
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  tieButton: {
    minHeight: 52,
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  tieButtonText: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  modalCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  modalTitle: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.text,
  },
  modalBody: {
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
    lineHeight: 24,
  },
  modalActions: {
    gap: theme.spacing.sm,
  },
  cancelButton: {
    minHeight: 52,
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.text,
  },
  confirmButton: {
    minHeight: 54,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: theme.fontSize.body,
    fontWeight: '800',
    color: theme.colors.primaryText,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});

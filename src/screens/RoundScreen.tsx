import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ConfirmModal } from '../components/ConfirmModal';
import { CordelCard } from '../components/CordelCard';
import type { MatchPlayer } from '../game/types';
import { theme } from '../theme/theme';

interface RoundScreenProps {
  readonly roundNumber: number;
  readonly startingPlayer: MatchPlayer;
  readonly alivePlayers: readonly MatchPlayer[];
  readonly lastRoundWasTie: boolean;
  readonly onEliminatePlayer: (playerId: string) => void;
  readonly onRecordTie: () => void;
  readonly onOpenHowToPlay: () => void;
  readonly onAbandonMatch: () => void;
}

export function RoundScreen({
  roundNumber,
  startingPlayer,
  alivePlayers,
  lastRoundWasTie,
  onEliminatePlayer,
  onRecordTie,
  onOpenHowToPlay,
  onAbandonMatch,
}: RoundScreenProps) {
  const [pendingPlayer, setPendingPlayer] = useState<MatchPlayer | null>(null);

  const formattedRound = String(roundNumber).padStart(2, '0');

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
      <View style={styles.topBar}>
        <View style={styles.roundBadge}>
          <Text style={styles.roundBadgeText}>RODADA {formattedRound}</Text>
        </View>

        <View style={styles.topActions}>
          <Pressable
            onPress={onOpenHowToPlay}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.topActionButton,
              styles.helpButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={[styles.topActionText, styles.helpText]}>❓ Ajuda</Text>
          </Pressable>
          <Pressable
            onPress={onAbandonMatch}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.topActionButton,
              styles.exitButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={[styles.topActionText, styles.exitText]}>Sair</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <CordelCard
          size="sm"
          backgroundColor={theme.colors.solSoft}
          contentStyle={styles.starterCard}
        >
          <View style={styles.starterInfo}>
            <Text style={styles.starterLabel}>
              COMEÇA A DICA (SENTIDO HORÁRIO)
            </Text>
            <Text style={styles.starterName}>{startingPlayer.name}</Text>
          </View>
          <Text style={styles.starterEmoji}>🗣️</Text>
        </CordelCard>

        {lastRoundWasTie ? (
          <CordelCard size="sm" contentStyle={styles.tieNoticeCard}>
            <Text style={styles.tieNoticeTitle}>ÚLTIMA RODADA</Text>
            <Text style={styles.tieNoticeText}>
              Empate na votação — ninguém saiu.
            </Text>
          </CordelCard>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Quem a roda decidiu eliminar?
          </Text>

          <View style={styles.playerGrid}>
            {alivePlayers.map((player) => (
              <View key={player.id} style={styles.playerCardSlot}>
                <View pointerEvents="none" style={styles.playerCardShadow} />
                <Pressable
                  style={({ pressed }) => [
                    styles.playerCard,
                    pressed && styles.playerCardPressed,
                  ]}
                  onPress={() => setPendingPlayer(player)}
                  accessibilityRole="button"
                  accessibilityLabel={`Eliminar ${player.name}`}
                >
                  <Text style={styles.playerName} numberOfLines={1}>
                    {player.name}
                  </Text>
                  <Text style={styles.playerHint}>Toque para eliminar</Text>
                </Pressable>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.tieCard}>
          <Text style={styles.tieHint}>
            <Text style={styles.tieHintBold}>Deu empate?</Text> Façam um 2º
            turno rápido só entre os empatados. Se continuar empatado:
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.tieButton,
              pressed && styles.tieButtonPressed,
            ]}
            onPress={onRecordTie}
            accessibilityRole="button"
          >
            <Text style={styles.tieButtonText}>🤝 Empate — ninguém saiu</Text>
          </Pressable>
        </View>
      </ScrollView>

      <ConfirmModal
        visible={pendingPlayer !== null}
        title={`Eliminar ${pendingPlayer?.name ?? ''}?`}
        body={`O papel real de ${pendingPlayer?.name ?? ''} será revelado imediatamente para toda a roda.`}
        cancelLabel="Cancelar"
        confirmLabel="Eliminar"
        showWarningIcon
        onCancel={() => setPendingPlayer(null)}
        onConfirm={handleConfirmElimination}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(31, 22, 41, 0.15)',
  },
  roundBadge: {
    backgroundColor: theme.colors.primary,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  roundBadgeText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 11,
    color: theme.colors.primaryText,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topActionButton: {
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  topActionText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
  },
  helpButton: {
    backgroundColor: theme.colors.sol,
  },
  helpText: {
    color: theme.colors.ink,
  },
  exitButton: {
    backgroundColor: theme.colors.surface,
  },
  exitText: {
    color: theme.colors.danger,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  container: {
    flexGrow: 1,
    padding: theme.spacing.md,
    gap: 14,
  },
  starterCard: {
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  starterInfo: {
    flex: 1,
    gap: 2,
  },
  starterLabel: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 10,
    color: 'rgba(31, 22, 41, 0.72)',
  },
  starterName: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 22,
    color: theme.colors.ink,
  },
  starterEmoji: {
    fontSize: 26,
  },
  tieNoticeCard: {
    padding: 12,
    gap: 4,
  },
  tieNoticeTitle: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 10,
    color: theme.colors.primary,
  },
  tieNoticeText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  playerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  playerCardSlot: {
    position: 'relative',
    width: '48%',
    flexGrow: 1,
    minWidth: 136,
    paddingRight: 4,
    paddingBottom: 4,
  },
  playerCardShadow: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: 0,
    bottom: 0,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.ink,
  },
  playerCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: theme.borderWidth.card,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.md,
    padding: 12,
    gap: 3,
  },
  playerCardPressed: {
    backgroundColor: theme.colors.dangerBg,
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  playerName: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 15,
    color: theme.colors.ink,
  },
  playerHint: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    color: theme.colors.primary,
  },
  tieCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(31, 22, 41, 0.35)',
    borderRadius: theme.radius.md,
    padding: 12,
    gap: 8,
  },
  tieHint: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 12,
    color: theme.colors.textSecondary,
    lineHeight: 17,
  },
  tieHintBold: {
    fontFamily: theme.fonts.sansExtraBold,
    color: theme.colors.ink,
  },
  tieButton: {
    width: '100%',
    paddingVertical: 11,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.background,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tieButtonPressed: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  tieButtonText: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 14,
    color: theme.colors.ink,
  },
});

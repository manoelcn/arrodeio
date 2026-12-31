import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ConfirmModal } from '../components/ConfirmModal';
import { CordelCard } from '../components/CordelCard';
import { MatchTopBar } from '../components/MatchTopBar';
import { PlayerCardGrid } from '../components/PlayerCardGrid';
import { PrimaryButton } from '../components/PrimaryButton';
import { RoundWordReconsultView } from '../components/RoundWordReconsultView';
import { ScreenTransition } from '../components/ScreenTransition';
import { TactilePressable } from '../components/TactilePressable';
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
  const [isReconsulting, setIsReconsulting] = useState(false);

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
      <MatchTopBar
        badgeLabel={`RODADA ${formattedRound}`}
        badgeBackgroundColor={theme.colors.primary}
        badgeTextColor={theme.colors.primaryText}
        onOpenHowToPlay={onOpenHowToPlay}
        onAbandonMatch={onAbandonMatch}
      />

      {isReconsulting ? (
        <ScreenTransition key="round-reconsult" variant="forward">
          <RoundWordReconsultView
            alivePlayers={alivePlayers}
            onClose={() => setIsReconsulting(false)}
          />
        </ScreenTransition>
      ) : (
        <ScreenTransition key="round-main" variant="fade">
          <ScrollView contentContainerStyle={styles.container}>
          <CordelCard
            size="sm"
            backgroundColor={theme.colors.solSoft}
            contentStyle={styles.starterCard}
          >
            <View style={styles.starterInfo}>
              <Text style={styles.starterLabel}>COMEÇA A DICA</Text>
              <Text style={styles.starterName}>{startingPlayer.name}</Text>
            </View>
            <Text style={styles.starterEmoji}>🗣️</Text>
          </CordelCard>

          <PrimaryButton
            label="Rever minha palavra"
            tone="surface"
            size="sm"
            onPress={() => setIsReconsulting(true)}
          />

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
              Quem a galera decidiu eliminar?
            </Text>

            <PlayerCardGrid
              players={alivePlayers}
              hintText="Toque para eliminar"
              hintColor={theme.colors.primary}
              pressedBackgroundColor={theme.colors.dangerBg}
              getAccessibilityLabel={(player) => `Eliminar ${player.name}`}
              onSelectPlayer={setPendingPlayer}
            />
          </View>

          <View style={styles.tieCard}>
            <Text style={styles.tieHint}>
              <Text style={styles.tieHintBold}>Deu empate?</Text> Façam um 2º
              turno rápido só entre os empatados. Se continuar empatado:
            </Text>
            <TactilePressable
              style={styles.tieButton}
              pressedStyle={styles.tieButtonPressed}
              pressTranslateY={2}
              pressScale={0.985}
              onPress={onRecordTie}
              accessibilityRole="button"
            >
              <Text style={styles.tieButtonText}>🤝 Empate — ninguém saiu</Text>
            </TactilePressable>
          </View>
        </ScrollView>
        </ScreenTransition>
      )}

      <ConfirmModal
        visible={pendingPlayer !== null}
        title={`Eliminar ${pendingPlayer?.name ?? ''}?`}
        body={`O papel real de ${pendingPlayer?.name ?? ''} será revelado imediatamente para toda a galera.`}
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

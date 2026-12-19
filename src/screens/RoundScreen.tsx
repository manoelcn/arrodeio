import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ConfirmModal } from '../components/ConfirmModal';
import { PixelSprite } from '../components/PixelSprite';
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
  readonly onOpenHowToPlay: () => void;
  readonly onAbandonMatch: () => void;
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
  onOpenHowToPlay,
  onAbandonMatch,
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
      <View style={styles.topBar}>
        <View style={styles.roundBadge}>
          <Text style={styles.roundBadgeText}>RODADA {roundNumber}</Text>
        </View>

        <View style={styles.topActions}>
          <Pressable
            onPress={onOpenHowToPlay}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.howToButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.howToText}>Como jogar</Text>
          </Pressable>
          <Pressable
            onPress={onAbandonMatch}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.exitButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.exitText}>Sair</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.starterCard}>
          <View style={styles.starterInfo}>
            <Text style={styles.starterLabel}>
              COMEÇA A DICA (SENTIDO HORÁRIO)
            </Text>
            <Text style={styles.starterName}>{startingPlayer.name}</Text>
          </View>
          <Text style={styles.starterEmoji}>🗣️</Text>
        </View>

        {lastEliminatedPlayer ? (
          <View style={styles.eliminatedBanner}>
            <View style={styles.eliminatedRow}>
              <View
                style={[
                  styles.eliminatedSpriteBox,
                  lastEliminatedPlayer.role === 'aluado' &&
                    styles.eliminatedSpriteNight,
                ]}
              >
                <PixelSprite name={lastEliminatedPlayer.role} size={36} />
              </View>
              <View style={styles.eliminatedBody}>
                <Text style={styles.eliminatedTitle}>ÚLTIMA ELIMINAÇÃO</Text>
                <Text style={styles.eliminatedText}>
                  {lastEliminatedPlayer.name} saiu da partida — Papel:{' '}
                  {ROLE_LABEL[lastEliminatedPlayer.role]}
                </Text>
              </View>
            </View>
            {lastAluadoGuess && !lastAluadoGuess.correct ? (
              <Text style={styles.missedGuessText}>
                Palpite de {lastAluadoGuess.playerName} (&ldquo;
                {lastAluadoGuess.guess}&rdquo;) incorreto — a partida continua!
              </Text>
            ) : null}
          </View>
        ) : lastRoundWasTie ? (
          <View style={styles.eliminatedBanner}>
            <Text style={styles.eliminatedTitle}>ÚLTIMA RODADA</Text>
            <Text style={styles.eliminatedText}>
              Empate na votação — ninguém saiu.
            </Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Quem a roda decidiu eliminar?
          </Text>

          <View style={styles.playerGrid}>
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
                <Text style={styles.playerName} numberOfLines={1}>
                  {player.name}
                </Text>
                <Text style={styles.playerHint}>Toque para eliminar</Text>
              </Pressable>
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
    backgroundColor: theme.colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.ink,
  },
  roundBadge: {
    backgroundColor: theme.colors.primary,
    borderWidth: 1.5,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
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
  howToButton: {
    backgroundColor: theme.colors.sol,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  howToText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    color: theme.colors.ink,
  },
  exitButton: {
    backgroundColor: theme.colors.background,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  exitText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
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
    backgroundColor: theme.colors.solSoft,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.md,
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
    color: 'rgba(31, 22, 41, 0.7)',
  },
  starterName: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 22,
    color: theme.colors.ink,
  },
  starterEmoji: {
    fontSize: 26,
  },
  eliminatedBanner: {
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.md,
    padding: 12,
    gap: 8,
  },
  eliminatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  eliminatedSpriteBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: theme.colors.background,
    borderWidth: 1.5,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eliminatedSpriteNight: {
    backgroundColor: theme.colors.night,
  },
  eliminatedBody: {
    flex: 1,
    gap: 2,
  },
  eliminatedTitle: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 10,
    color: theme.colors.primary,
  },
  eliminatedText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  missedGuessText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 12,
    color: theme.colors.aluado,
    backgroundColor: theme.colors.aluadoSoft,
    padding: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: theme.colors.aluado,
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
  playerCard: {
    width: '48%',
    flexGrow: 1,
    minWidth: 136,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRightWidth: 4,
    borderBottomWidth: 4,
    borderRadius: theme.radius.md,
    padding: 12,
    gap: 3,
  },
  playerCardPressed: {
    backgroundColor: theme.colors.dangerBg,
    borderBottomWidth: 2,
    transform: [{ translateY: 2 }],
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
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: 'rgba(31, 22, 41, 0.3)',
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

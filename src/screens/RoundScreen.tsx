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
import { SecondaryButton } from '../components/SecondaryButton';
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
        <View style={styles.roundBadge}>
          <Text style={styles.roundTitle}>Rodada {roundNumber}</Text>
        </View>

        <View style={styles.starterCard}>
          <Text style={styles.starterLabel}>Quem começa a dar a dica</Text>
          <Text style={styles.starterName}>{startingPlayer.name}</Text>
          <Text style={styles.starterHint}>
            Cada jogador vivo dá uma dica curta no sentido horário.
          </Text>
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
                <PixelSprite name={lastEliminatedPlayer.role} size={48} />
              </View>
              <View style={styles.eliminatedBody}>
                <Text style={styles.eliminatedTitle}>Última eliminação</Text>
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
                <View style={styles.eliminatePill}>
                  <Text style={styles.eliminateTag}>Eliminar</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.tieCard}>
          <Text style={styles.tieHint}>
            Em caso de empate, façam um segundo turno rápido apenas entre os
            empatados. Se o empate continuar, ninguém sai.
          </Text>
          <SecondaryButton
            label="Empate — ninguém saiu"
            onPress={onRecordTie}
          />
        </View>
      </ScrollView>

      <ConfirmModal
        visible={pendingPlayer !== null}
        title="Confirmar eliminação"
        body={`Tem certeza que deseja eliminar ${pendingPlayer?.name} e revelar seu papel?`}
        cancelLabel="Cancelar"
        confirmLabel="Confirmar eliminação"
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
  container: {
    flexGrow: 1,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  roundBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.primary,
    ...theme.cardFrameSm,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    marginTop: theme.spacing.xs,
  },
  roundTitle: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.primaryText,
    letterSpacing: 0.4,
  },
  starterCard: {
    backgroundColor: theme.colors.solSoft,
    ...theme.cardFrame,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.xs,
  },
  starterLabel: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.micro,
    color: theme.colors.ink,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  starterName: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.hero,
    color: theme.colors.ink,
  },
  starterHint: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
  eliminatedBanner: {
    backgroundColor: theme.colors.surface,
    ...theme.cardFrameSm,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  eliminatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  eliminatedSpriteBox: {
    width: 56,
    height: 56,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.background,
    borderWidth: 2,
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
    fontSize: theme.fontSize.micro,
    color: theme.colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  eliminatedText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
  },
  missedGuessText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.aluado,
    backgroundColor: theme.colors.aluadoSoft,
    padding: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    borderWidth: 1.5,
    borderColor: theme.colors.aluado,
  },
  section: {
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.text,
  },
  sectionSubtitle: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
  },
  playerList: {
    gap: theme.spacing.sm,
  },
  playerCard: {
    minHeight: 62,
    backgroundColor: theme.colors.surface,
    ...theme.cardFrameSm,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  playerCardPressed: {
    backgroundColor: theme.colors.dangerBg,
    borderBottomWidth: 2,
    transform: [{ translateY: 2 }],
  },
  playerName: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.ink,
  },
  eliminatePill: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 5,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.dangerBg,
    borderWidth: 1.5,
    borderColor: theme.colors.danger,
  },
  eliminateTag: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.danger,
  },
  tieCard: {
    backgroundColor: theme.colors.surface,
    ...theme.cardFrameSm,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  tieHint: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
});

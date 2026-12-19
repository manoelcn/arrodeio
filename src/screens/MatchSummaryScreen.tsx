import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PixelSprite, type SpriteName } from '../components/PixelSprite';
import { PrimaryButton } from '../components/PrimaryButton';
import { RoleBadge } from '../components/RoleBadge';
import { SecondaryButton } from '../components/SecondaryButton';
import { FACTION_WINNER_TITLE, WIN_REASON_TEXT } from '../game/labels';
import type {
  Faction,
  FinishedMatchState,
  MatchScoreEntry,
  ScoreboardEntry,
} from '../game/types';
import { theme } from '../theme/theme';

const FACTION_BANNER: Record<
  Faction,
  { readonly bg: string; readonly sprite: SpriteName; readonly nightFrame: boolean }
> = {
  civil: { bg: theme.colors.mandacaru, sprite: 'civil', nightFrame: false },
  desenrolado: {
    bg: theme.colors.desenrolado,
    sprite: 'desenrolado',
    nightFrame: false,
  },
  aluado: { bg: theme.colors.aluado, sprite: 'aluado', nightFrame: true },
};

interface MatchSummaryScreenProps {
  readonly match: FinishedMatchState;
  readonly matchPoints: readonly MatchScoreEntry[];
  readonly scoreboard: readonly ScoreboardEntry[];
  readonly onNewMatch: () => void;
  readonly onEndSession: () => void;
}

export function MatchSummaryScreen({
  match,
  matchPoints,
  scoreboard,
  onNewMatch,
  onEndSession,
}: MatchSummaryScreenProps) {
  const winnerTitle = FACTION_WINNER_TITLE[match.winner];
  const reasonText = WIN_REASON_TEXT[match.winReason];
  const banner = FACTION_BANNER[match.winner];
  const pointsByPlayerId = new Map(
    matchPoints.map((entry) => [entry.playerId, entry.pointsEarned]),
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={[styles.winnerCard, { backgroundColor: banner.bg }]}>
        <View
          style={[
            styles.winnerSpriteFrame,
            banner.nightFrame && styles.winnerSpriteNight,
          ]}
        >
          <PixelSprite name={banner.sprite} size={64} />
        </View>
        <Text style={styles.winnerTitle}>{winnerTitle}</Text>
        <Text style={styles.reasonText}>{reasonText}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Palavras da partida</Text>
        <View style={styles.wordsGrid}>
          <View style={styles.wordTile}>
            <Text style={[styles.wordLabel, { color: theme.colors.mandacaru }]}>
              Palavra dos Civis
            </Text>
            <Text style={styles.wordValue}>{match.civilWord}</Text>
          </View>
          {match.desenroladoWord !== null ? (
            <View style={styles.wordTile}>
              <Text
                style={[styles.wordLabel, { color: theme.colors.desenrolado }]}
              >
                Palavra dos Desenrolados
              </Text>
              <Text style={styles.wordValue}>{match.desenroladoWord}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Papéis revelados</Text>
        {match.players.map((player) => {
          const earned = pointsByPlayerId.get(player.id) ?? 0;
          return (
            <View key={player.id} style={styles.row}>
              <View style={styles.playerInfo}>
                <Text style={styles.playerName}>{player.name}</Text>
                <Text style={styles.playerStatus}>
                  {player.alive ? 'Vivo' : 'Eliminado'} • +{earned} pts
                </Text>
              </View>
              <RoleBadge role={player.role} size="sm" />
            </View>
          );
        })}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Placar da sessão</Text>
        {scoreboard.map((entry, index) => (
          <View
            key={entry.name}
            style={[styles.scoreRow, index === 0 && styles.leaderScoreRow]}
          >
            <View style={styles.scoreRankRow}>
              <Text style={styles.rankText}>{index + 1}º</Text>
              <Text style={styles.playerName}>{entry.name}</Text>
            </View>
            <Text style={styles.scorePoints}>{entry.points} pts</Text>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <PrimaryButton label="Nova partida" onPress={onNewMatch} />
        <SecondaryButton
          label="Encerrar sessão"
          onPress={onEndSession}
          tone="danger"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
  winnerCard: {
    ...theme.cardFrame,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  winnerSpriteFrame: {
    width: 80,
    height: 80,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.background,
    borderWidth: 2.5,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  winnerSpriteNight: {
    backgroundColor: theme.colors.night,
  },
  winnerTitle: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.primaryText,
    textAlign: 'center',
  },
  reasonText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.primaryText,
    textAlign: 'center',
    opacity: 0.95,
  },
  card: {
    backgroundColor: theme.colors.surface,
    ...theme.cardFrame,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.ink,
  },
  wordsGrid: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  wordTile: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
    alignItems: 'center',
    gap: 4,
  },
  wordLabel: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: theme.fontSize.micro,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  wordValue: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderTopWidth: 1.5,
    borderTopColor: theme.colors.borderSubtle,
  },
  playerInfo: {
    flex: 1,
    flexShrink: 1,
    gap: 2,
  },
  playerName: {
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
  },
  playerStatus: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.background,
  },
  leaderScoreRow: {
    backgroundColor: theme.colors.solSoft,
    borderWidth: 1.5,
    borderColor: theme.colors.ink,
  },
  scoreRankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  rankText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.primary,
    minWidth: 30,
  },
  scorePoints: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.ink,
  },
  actions: {
    gap: theme.spacing.sm,
  },
});

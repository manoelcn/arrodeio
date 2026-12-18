import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { RoleBadge } from '../components/RoleBadge';
import { SecondaryButton } from '../components/SecondaryButton';
import { FACTION_WINNER_TITLE, WIN_REASON_TEXT } from '../game/labels';
import type {
  FinishedMatchState,
  MatchScoreEntry,
  ScoreboardEntry,
} from '../game/types';
import { theme } from '../theme/theme';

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
  const pointsByPlayerId = new Map(
    matchPoints.map((entry) => [entry.playerId, entry.pointsEarned]),
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.winnerCard}>
        <Text style={styles.winnerTitle}>{winnerTitle}</Text>
        <Text style={styles.reasonText}>{reasonText}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Palavras da partida</Text>
        <View style={styles.row}>
          <Text style={styles.wordLabel}>Palavra dos Civis</Text>
          <Text style={styles.wordValue}>{match.civilWord}</Text>
        </View>
        {match.desenroladoWord !== null ? (
          <View style={styles.row}>
            <Text style={styles.wordLabel}>Palavra dos Desenrolados</Text>
            <Text style={styles.wordValue}>{match.desenroladoWord}</Text>
          </View>
        ) : null}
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
              <RoleBadge role={player.role} />
            </View>
          );
        })}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Placar da sessão</Text>
        {scoreboard.map((entry, index) => (
          <View key={entry.name} style={styles.row}>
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
    backgroundColor: theme.colors.accentBg,
    borderColor: theme.colors.accentBorder,
    borderWidth: 1.5,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.xs,
    marginTop: theme.spacing.sm,
  },
  winnerTitle: {
    fontSize: theme.fontSize.title,
    fontWeight: '900',
    color: theme.colors.primary,
  },
  reasonText: {
    fontSize: theme.fontSize.body,
    fontWeight: '600',
    color: theme.colors.text,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.text,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: theme.colors.surfaceMuted,
  },
  wordLabel: {
    flex: 1,
    flexShrink: 1,
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  wordValue: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.text,
    textAlign: 'right',
  },
  playerInfo: {
    flex: 1,
    flexShrink: 1,
    gap: 2,
  },
  playerName: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.text,
  },
  playerStatus: {
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
  },
  scoreRankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  rankText: {
    fontSize: theme.fontSize.body,
    fontWeight: '800',
    color: theme.colors.primary,
    minWidth: 28,
  },
  scorePoints: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.text,
  },
  actions: {
    gap: theme.spacing.sm,
  },
});

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import {
  FACTION_WINNER_TITLE,
  ROLE_LABEL,
  WIN_REASON_TEXT,
} from '../game/labels';
import type {
  MatchScoreEntry,
  MatchState,
  Role,
  ScoreboardEntry,
} from '../game/types';
import { theme } from '../theme/theme';

interface MatchSummaryScreenProps {
  readonly match: MatchState;
  readonly matchPoints: readonly MatchScoreEntry[];
  readonly scoreboard: readonly ScoreboardEntry[];
  readonly onNewMatch: () => void;
  readonly onEndSession: () => void;
}

function getRoleBadgeColors(role: Role) {
  if (role === 'civil') {
    return {
      backgroundColor: theme.colors.civilBadgeBg,
      color: theme.colors.civilBadgeText,
    };
  }
  if (role === 'gaiato') {
    return {
      backgroundColor: theme.colors.gaiatoBadgeBg,
      color: theme.colors.gaiatoBadgeText,
    };
  }
  return {
    backgroundColor: theme.colors.aluadoBadgeBg,
    color: theme.colors.aluadoBadgeText,
  };
}

export function MatchSummaryScreen({
  match,
  matchPoints,
  scoreboard,
  onNewMatch,
  onEndSession,
}: MatchSummaryScreenProps) {
  const winnerTitle = match.winner ? FACTION_WINNER_TITLE[match.winner] : 'Partida encerrada';
  const reasonText = match.winReason ? WIN_REASON_TEXT[match.winReason] : '';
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
        {match.gaiatoWord !== null ? (
          <View style={styles.row}>
            <Text style={styles.wordLabel}>Palavra dos Gaiatos</Text>
            <Text style={styles.wordValue}>{match.gaiatoWord}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Papéis revelados</Text>
        {match.players.map((player) => {
          const badge = getRoleBadgeColors(player.role);
          const earned = pointsByPlayerId.get(player.id) ?? 0;
          return (
            <View key={player.id} style={styles.row}>
              <View style={styles.playerInfo}>
                <Text style={styles.playerName}>{player.name}</Text>
                <Text style={styles.playerStatus}>
                  {player.alive ? 'Vivo' : 'Eliminado'} • +{earned} pts
                </Text>
              </View>
              <View
                style={[
                  styles.roleBadge,
                  { backgroundColor: badge.backgroundColor },
                ]}
              >
                <Text style={[styles.roleBadgeText, { color: badge.color }]}>
                  {ROLE_LABEL[player.role]}
                </Text>
              </View>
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
        <Pressable
          style={({ pressed }) => [
            styles.endSessionButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={onEndSession}
          accessibilityRole="button"
        >
          <Text style={styles.endSessionButtonText}>Encerrar sessão</Text>
        </Pressable>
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
    paddingVertical: theme.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: theme.colors.surfaceMuted,
  },
  wordLabel: {
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  wordValue: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.text,
  },
  playerInfo: {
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
  roleBadge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.pill,
  },
  roleBadgeText: {
    fontSize: theme.fontSize.body,
    fontWeight: '800',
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
  endSessionButton: {
    minHeight: 54,
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  endSessionButtonText: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.danger,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  FACTION_WINNER_TITLE,
  ROLE_LABEL,
  WIN_REASON_TEXT,
} from '../game/labels';
import type { MatchState, Role } from '../game/types';
import { theme } from '../theme/theme';

interface MatchSummaryScreenProps {
  readonly match: MatchState;
  readonly onNewMatch: () => void;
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
  onNewMatch,
}: MatchSummaryScreenProps) {
  const winnerTitle = match.winner ? FACTION_WINNER_TITLE[match.winner] : 'Partida encerrada';
  const reasonText = match.winReason ? WIN_REASON_TEXT[match.winReason] : '';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.winnerCard}>
        <Text style={styles.winnerTitle}>{winnerTitle}</Text>
        <Text style={styles.reasonText}>{reasonText}</Text>
      </View>

      <View style={styles.wordsCard}>
        <Text style={styles.sectionTitle}>Palavras da partida</Text>
        <View style={styles.wordRow}>
          <Text style={styles.wordLabel}>Palavra dos Civis</Text>
          <Text style={styles.wordValue}>{match.civilWord}</Text>
        </View>
        <View style={styles.wordRow}>
          <Text style={styles.wordLabel}>Palavra dos Gaiatos</Text>
          <Text style={styles.wordValue}>{match.gaiatoWord}</Text>
        </View>
      </View>

      <View style={styles.playersCard}>
        <Text style={styles.sectionTitle}>Papéis revelados</Text>
        {match.players.map((player) => {
          const badge = getRoleBadgeColors(player.role);
          return (
            <View key={player.id} style={styles.playerRow}>
              <View style={styles.playerInfo}>
                <Text style={styles.playerName}>{player.name}</Text>
                <Text style={styles.playerStatus}>
                  {player.alive ? 'Vivo' : 'Eliminado'}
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

      <Pressable
        style={({ pressed }) => [
          styles.primaryButton,
          pressed && styles.primaryButtonPressed,
        ]}
        onPress={onNewMatch}
        accessibilityRole="button"
      >
        <Text style={styles.primaryButtonText}>Nova partida</Text>
      </Pressable>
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
  wordsCard: {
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
  wordRow: {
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
  playersCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  playerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: theme.colors.surfaceMuted,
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
  primaryButton: {
    minHeight: 58,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.xs,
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

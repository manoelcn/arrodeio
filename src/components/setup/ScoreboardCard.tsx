import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ScoreboardEntry } from '../../game/types';
import { theme } from '../../theme/theme';

interface ScoreboardCardProps {
  readonly scoreboard: readonly ScoreboardEntry[];
}

export function ScoreboardCard({ scoreboard }: ScoreboardCardProps) {
  if (scoreboard.length === 0) {
    return null;
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Placar da sessão em andamento</Text>
      {scoreboard.map((entry, index) => (
        <View
          key={entry.name}
          style={[styles.row, index === 0 && styles.leaderRow]}
        >
          <Text style={styles.name}>
            {index + 1}º {entry.name}
          </Text>
          <Text style={styles.points}>{entry.points} pts</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    ...theme.cardFrame,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  title: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.text,
    marginBottom: 2,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.background,
  },
  leaderRow: {
    backgroundColor: theme.colors.solSoft,
    borderWidth: 1.5,
    borderColor: theme.colors.ink,
  },
  name: {
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
  },
  points: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.primary,
  },
});

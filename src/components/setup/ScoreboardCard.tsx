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
        <View key={entry.name} style={styles.row}>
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
    borderColor: theme.colors.border,
    borderWidth: 1.5,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  title: {
    fontSize: theme.fontSize.body,
    fontWeight: '800',
    color: theme.colors.text,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: theme.colors.surfaceMuted,
  },
  name: {
    fontSize: theme.fontSize.body,
    fontWeight: '600',
    color: theme.colors.text,
  },
  points: {
    fontSize: theme.fontSize.body,
    fontWeight: '800',
    color: theme.colors.primary,
  },
});

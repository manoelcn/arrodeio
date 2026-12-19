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
      <View style={styles.headerRow}>
        <Text style={styles.title}>PLACAR DA SESSÃO</Text>
        <Text style={styles.subtitle}>Em andamento</Text>
      </View>
      <View style={styles.list}>
        {scoreboard.map((entry, index) => (
          <View
            key={entry.name}
            style={[styles.row, index === 0 && styles.leaderRow]}
          >
            <View style={styles.rankName}>
              <Text style={styles.rank}>{index + 1}º</Text>
              <Text style={styles.name}>{entry.name}</Text>
            </View>
            <Text style={styles.points}>{entry.points} pts</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.md,
    padding: 14,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 11,
    color: theme.colors.ink,
  },
  subtitle: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    color: theme.colors.textSecondary,
  },
  list: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(250, 243, 227, 0.55)',
  },
  leaderRow: {
    backgroundColor: theme.colors.solSoft,
  },
  rankName: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rank: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 11,
    color: theme.colors.ink,
    minWidth: 22,
  },
  name: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  points: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 12,
    color: theme.colors.ink,
  },
});

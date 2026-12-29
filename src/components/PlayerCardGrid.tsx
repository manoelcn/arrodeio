import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { MatchPlayer } from '../game/types';
import { theme } from '../theme/theme';

interface PlayerCardGridProps {
  readonly players: readonly MatchPlayer[];
  readonly hintText: string;
  readonly hintColor: string;
  readonly pressedBackgroundColor: string;
  readonly getAccessibilityLabel: (player: MatchPlayer) => string;
  readonly onSelectPlayer: (player: MatchPlayer) => void;
}

export function PlayerCardGrid({
  players,
  hintText,
  hintColor,
  pressedBackgroundColor,
  getAccessibilityLabel,
  onSelectPlayer,
}: PlayerCardGridProps) {
  return (
    <View style={styles.playerGrid}>
      {players.map((player) => (
        <View key={player.id} style={styles.playerCardSlot}>
          <View pointerEvents="none" style={styles.playerCardShadow} />
          <Pressable
            style={({ pressed }) => [
              styles.playerCard,
              pressed && [
                styles.playerCardPressed,
                { backgroundColor: pressedBackgroundColor },
              ],
            ]}
            onPress={() => onSelectPlayer(player)}
            accessibilityRole="button"
            accessibilityLabel={getAccessibilityLabel(player)}
          >
            <Text style={styles.playerName} numberOfLines={1}>
              {player.name}
            </Text>
            <Text style={[styles.playerHint, { color: hintColor }]}>
              {hintText}
            </Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  playerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  playerCardSlot: {
    position: 'relative',
    width: '48%',
    flexGrow: 1,
    minWidth: 136,
    paddingRight: 4,
    paddingBottom: 4,
  },
  playerCardShadow: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: 0,
    bottom: 0,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.ink,
  },
  playerCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: theme.borderWidth.card,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.md,
    padding: 12,
    gap: 3,
  },
  playerCardPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  playerName: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 15,
    color: theme.colors.ink,
  },
  playerHint: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
  },
});

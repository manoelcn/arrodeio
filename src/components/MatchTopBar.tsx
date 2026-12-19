import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/theme';

interface MatchTopBarProps {
  readonly badgeLabel: string;
  readonly badgeBackgroundColor: string;
  readonly badgeTextColor: string;
  readonly onOpenHowToPlay: () => void;
  readonly onAbandonMatch: () => void;
}

export function MatchTopBar({
  badgeLabel,
  badgeBackgroundColor,
  badgeTextColor,
  onOpenHowToPlay,
  onAbandonMatch,
}: MatchTopBarProps) {
  return (
    <View style={styles.topBar}>
      <View style={[styles.badge, { backgroundColor: badgeBackgroundColor }]}>
        <Text style={[styles.badgeText, { color: badgeTextColor }]}>
          {badgeLabel}
        </Text>
      </View>

      <View style={styles.topActions}>
        <Pressable
          onPress={onOpenHowToPlay}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.topActionButton,
            styles.helpButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={[styles.topActionText, styles.helpText]}>❓ Ajuda</Text>
        </Pressable>
        <Pressable
          onPress={onAbandonMatch}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.topActionButton,
            styles.exitButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={[styles.topActionText, styles.exitText]}>Sair</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(31, 22, 41, 0.15)',
  },
  badge: {
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 11,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topActionButton: {
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  topActionText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
  },
  helpButton: {
    backgroundColor: theme.colors.sol,
  },
  helpText: {
    color: theme.colors.ink,
  },
  exitButton: {
    backgroundColor: theme.colors.surface,
  },
  exitText: {
    color: theme.colors.danger,
  },
  buttonPressed: {
    opacity: 0.75,
  },
});

import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { theme } from '../theme/theme';

interface CompactButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly tone?: 'primary' | 'danger';
}

export function CompactButton({
  label,
  onPress,
  tone = 'primary',
}: CompactButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <Text
        style={[
          styles.label,
          tone === 'danger' ? styles.dangerLabel : styles.primaryLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  label: {
    fontSize: theme.fontSize.caption,
    fontWeight: '700',
  },
  primaryLabel: {
    color: theme.colors.primary,
  },
  dangerLabel: {
    color: theme.colors.danger,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});

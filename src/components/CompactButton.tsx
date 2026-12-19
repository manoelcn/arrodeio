import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { theme } from '../theme/theme';

interface CompactButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly tone?: 'primary' | 'danger' | 'neutral' | 'sol';
}

const TONE_CONTAINER_STYLE = {
  primary: 'primaryButton',
  danger: 'dangerButton',
  neutral: 'neutralButton',
  sol: 'solButton',
} as const;

const TONE_LABEL_STYLE = {
  primary: 'primaryLabel',
  danger: 'dangerLabel',
  neutral: 'neutralLabel',
  sol: 'solLabel',
} as const;

export function CompactButton({
  label,
  onPress,
  tone = 'primary',
}: CompactButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        styles[TONE_CONTAINER_STYLE[tone]],
        pressed && styles.buttonPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <Text style={[styles.label, styles[TONE_LABEL_STYLE[tone]]]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 7,
    borderRadius: theme.radius.sm,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRightWidth: 3,
    borderBottomWidth: 3.5,
  },
  primaryButton: {
    backgroundColor: theme.colors.surface,
  },
  dangerButton: {
    backgroundColor: theme.colors.dangerBg,
  },
  neutralButton: {
    backgroundColor: theme.colors.surface,
  },
  solButton: {
    backgroundColor: theme.colors.sol,
  },
  label: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: theme.fontSize.caption,
  },
  primaryLabel: {
    color: theme.colors.primary,
  },
  dangerLabel: {
    color: theme.colors.danger,
  },
  neutralLabel: {
    color: theme.colors.ink,
  },
  solLabel: {
    color: theme.colors.ink,
  },
  buttonPressed: {
    borderBottomWidth: 2,
    transform: [{ translateY: 1.5 }],
  },
});

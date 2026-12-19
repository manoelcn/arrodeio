import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { theme } from '../theme/theme';

export type PrimaryButtonTone = 'barro' | 'sol' | 'aluado' | 'danger';

interface PrimaryButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly disabled?: boolean;
  readonly tone?: PrimaryButtonTone;
}

const TONE_STYLES: Record<
  PrimaryButtonTone,
  {
    readonly bg: string;
    readonly pressedBg: string;
    readonly text: string;
  }
> = {
  barro: {
    bg: theme.colors.primary,
    pressedBg: theme.colors.primaryPressed,
    text: theme.colors.primaryText,
  },
  sol: {
    bg: theme.colors.sol,
    pressedBg: theme.colors.solPressed,
    text: theme.colors.ink,
  },
  aluado: {
    bg: theme.colors.aluado,
    pressedBg: theme.colors.aluadoPressed,
    text: theme.colors.primaryText,
  },
  danger: {
    bg: theme.colors.danger,
    pressedBg: theme.colors.dangerPressed,
    text: theme.colors.primaryText,
  },
};

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  tone = 'barro',
}: PrimaryButtonProps) {
  const palette = TONE_STYLES[tone];

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.bg },
        disabled && styles.buttonDisabled,
        pressed &&
          !disabled && [
            styles.buttonPressed,
            { backgroundColor: palette.pressedBg },
          ],
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    borderRadius: theme.radius.md,
    ...theme.buttonFrame,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.xs,
  },
  buttonPressed: {
    ...theme.buttonFramePressed,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  label: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.subtitle,
    letterSpacing: 0.3,
  },
});

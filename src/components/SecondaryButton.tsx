import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { theme } from '../theme/theme';

interface SecondaryButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly tone?: 'primary' | 'danger';
  readonly disabled?: boolean;
}

export function SecondaryButton({
  label,
  onPress,
  tone = 'primary',
  disabled = false,
}: SecondaryButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        tone === 'danger' ? styles.dangerButton : styles.primaryButton,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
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
    minHeight: 52,
    borderRadius: theme.radius.md,
    borderWidth: 2.5,
    borderColor: theme.colors.ink,
    borderBottomWidth: 5,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  primaryButton: {
    backgroundColor: theme.colors.surface,
  },
  dangerButton: {
    backgroundColor: theme.colors.dangerBg,
  },
  label: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.body,
  },
  primaryLabel: {
    color: theme.colors.ink,
  },
  dangerLabel: {
    color: theme.colors.danger,
  },
  buttonPressed: {
    borderBottomWidth: 2.5,
    transform: [{ translateY: 2.5 }],
  },
  buttonDisabled: {
    opacity: 0.45,
  },
});

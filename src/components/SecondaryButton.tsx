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
    borderWidth: 1.5,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  primaryButton: {
    borderColor: theme.colors.primary,
  },
  dangerButton: {
    borderColor: theme.colors.border,
  },
  label: {
    fontSize: theme.fontSize.body,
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
  buttonDisabled: {
    opacity: 0.45,
  },
});

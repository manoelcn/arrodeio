import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/theme';

interface ErrorBannerProps {
  readonly message: string;
  readonly compact?: boolean;
}

export function ErrorBanner({ message, compact = false }: ErrorBannerProps) {
  return (
    <View
      style={[styles.box, compact && styles.boxCompact]}
      accessibilityRole="alert"
    >
      <Text style={[styles.text, compact && styles.textCompact]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: theme.colors.dangerBg,
    borderColor: theme.colors.danger,
    borderWidth: 2,
    borderLeftWidth: 5,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
  },
  boxCompact: {
    padding: theme.spacing.sm,
  },
  text: {
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.danger,
  },
  textCompact: {
    fontSize: theme.fontSize.caption,
  },
});

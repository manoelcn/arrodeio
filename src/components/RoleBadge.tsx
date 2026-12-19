import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ROLE_LABEL } from '../game/labels';
import type { Role } from '../game/types';
import { theme } from '../theme/theme';

interface RoleBadgeProps {
  readonly role: Role;
  readonly size?: 'sm' | 'md';
}

const ROLE_BADGE_COLORS: Record<
  Role,
  { readonly backgroundColor: string; readonly color: string }
> = {
  civil: {
    backgroundColor: theme.colors.civilBadgeBg,
    color: theme.colors.civilBadgeText,
  },
  desenrolado: {
    backgroundColor: theme.colors.desenroladoBadgeBg,
    color: theme.colors.desenroladoBadgeText,
  },
  aluado: {
    backgroundColor: theme.colors.aluadoBadgeBg,
    color: theme.colors.aluadoBadgeText,
  },
};

export function RoleBadge({ role, size = 'md' }: RoleBadgeProps) {
  const colors = ROLE_BADGE_COLORS[role];

  return (
    <View
      style={[
        styles.badge,
        size === 'sm' ? styles.badgeSm : styles.badgeMd,
        { backgroundColor: colors.backgroundColor },
      ]}
    >
      <Text
        style={[
          styles.label,
          size === 'sm' ? styles.labelSm : styles.labelMd,
          { color: colors.color },
        ]}
      >
        {ROLE_LABEL[role]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexShrink: 0,
    borderRadius: theme.radius.sm,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRightWidth: 3,
    borderBottomWidth: 3,
  },
  badgeSm: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
  },
  badgeMd: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
  },
  label: {
    fontFamily: theme.fonts.pixelBold,
    letterSpacing: 0.4,
  },
  labelSm: {
    fontSize: theme.fontSize.micro,
  },
  labelMd: {
    fontSize: theme.fontSize.caption,
  },
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ROLE_LABEL } from '../game/labels';
import type { Role } from '../game/types';
import { theme } from '../theme/theme';

export type RoleBadgeSize = 'xs' | 'sm' | 'md';

interface RoleBadgeProps {
  readonly role: Role;
  readonly size?: RoleBadgeSize;
  readonly label?: string;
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

export function RoleBadge({ role, size = 'md', label }: RoleBadgeProps) {
  const colors = ROLE_BADGE_COLORS[role];
  const displayLabel = (label ?? ROLE_LABEL[role]).toUpperCase();

  return (
    <View
      style={[
        styles.badge,
        size === 'xs' && styles.badgeXs,
        size === 'sm' && styles.badgeSm,
        size === 'md' && styles.badgeMd,
        { backgroundColor: colors.backgroundColor },
      ]}
    >
      <Text
        style={[
          styles.label,
          size === 'xs' && styles.labelXs,
          size === 'sm' && styles.labelSm,
          size === 'md' && styles.labelMd,
          { color: colors.color },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit={size === 'xs'}
      >
        {displayLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexShrink: 0,
    borderColor: theme.colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeXs: {
    alignSelf: 'center',
    borderRadius: 6,
    borderWidth: 1.5,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  badgeSm: {
    borderRadius: theme.radius.sm,
    borderWidth: 2,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
  },
  badgeMd: {
    borderRadius: theme.radius.sm,
    borderWidth: 2,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
  },
  label: {
    fontFamily: theme.fonts.pixelBold,
    letterSpacing: 0.4,
  },
  labelXs: {
    fontFamily: theme.fonts.pixel,
    fontSize: 8.5,
    lineHeight: 11,
    letterSpacing: 0.2,
  },
  labelSm: {
    fontSize: theme.fontSize.micro,
  },
  labelMd: {
    fontSize: theme.fontSize.caption,
  },
});

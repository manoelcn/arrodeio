import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ROLE_LABEL } from '../game/labels';
import type { Role } from '../game/types';
import { theme } from '../theme/theme';

export type RoleBadgeSize = 'xs' | 'sm' | 'md';

interface RoleBadgeProps {
  readonly role: Role;
  readonly size?: RoleBadgeSize;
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

const SIZE_STYLES = {
  xs: { badge: 'badgeXs', label: 'labelXs', fit: true },
  sm: { badge: 'badgeSm', label: 'labelSm', fit: false },
  md: { badge: 'badgeMd', label: 'labelMd', fit: false },
} as const;

export function RoleBadge({ role, size = 'md' }: RoleBadgeProps) {
  const colors = ROLE_BADGE_COLORS[role];
  const sizeConfig = SIZE_STYLES[size];

  return (
    <View
      style={[
        styles.badge,
        styles[sizeConfig.badge],
        { backgroundColor: colors.backgroundColor },
      ]}
    >
      <Text
        style={[
          styles.label,
          styles[sizeConfig.label],
          { color: colors.color },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit={sizeConfig.fit}
      >
        {ROLE_LABEL[role].toUpperCase()}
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

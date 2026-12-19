import React from 'react';
import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { theme } from '../theme/theme';

export type CordelCardSize = 'md' | 'sm';

interface CordelCardProps {
  readonly children: React.ReactNode;
  readonly size?: CordelCardSize;
  readonly radius?: number;
  readonly backgroundColor?: string;
  readonly borderColor?: string;
  readonly shadowColor?: string;
  readonly style?: StyleProp<ViewStyle>;
  readonly contentStyle?: StyleProp<ViewStyle>;
}

const SIZE_CONFIG: Record<
  CordelCardSize,
  {
    readonly offset: number;
    readonly borderWidth: number;
    readonly defaultRadius: number;
  }
> = {
  md: {
    offset: 6,
    borderWidth: theme.borderWidth.strong,
    defaultRadius: theme.radius.lg,
  },
  sm: {
    offset: 4,
    borderWidth: theme.borderWidth.card,
    defaultRadius: theme.radius.md,
  },
};

export function CordelCard({
  children,
  size = 'md',
  radius,
  backgroundColor = theme.colors.surface,
  borderColor = theme.colors.ink,
  shadowColor = theme.colors.ink,
  style,
  contentStyle,
}: CordelCardProps) {
  const config = SIZE_CONFIG[size];
  const resolvedRadius = radius ?? config.defaultRadius;

  return (
    <View
      style={[
        styles.wrapper,
        { paddingRight: config.offset, paddingBottom: config.offset },
        style,
      ]}
    >
      <View
        pointerEvents="none"
        style={[
          styles.shadow,
          {
            top: config.offset,
            left: config.offset,
            borderRadius: resolvedRadius,
            backgroundColor: shadowColor,
          },
        ]}
      />
      <View
        style={[
          styles.card,
          {
            borderRadius: resolvedRadius,
            borderWidth: config.borderWidth,
            borderColor,
            backgroundColor,
          },
          contentStyle,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  shadow: {
    position: 'absolute',
    right: 0,
    bottom: 0,
  },
  card: {
    overflow: 'hidden',
  },
});

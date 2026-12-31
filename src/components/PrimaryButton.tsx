import React, { useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { motion, USE_NATIVE_DRIVER } from '../theme/motion';
import { theme } from '../theme/theme';

export type PrimaryButtonTone =
  | 'barro'
  | 'sol'
  | 'aluado'
  | 'danger'
  | 'surface';

export type PrimaryButtonSize = 'md' | 'sm';

interface PrimaryButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly disabled?: boolean;
  readonly tone?: PrimaryButtonTone;
  readonly size?: PrimaryButtonSize;
  readonly style?: StyleProp<ViewStyle>;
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
  surface: {
    bg: theme.colors.surface,
    pressedBg: theme.colors.surfaceMuted,
    text: theme.colors.ink,
  },
};

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  tone = 'barro',
  size = 'md',
  style,
}: PrimaryButtonProps) {
  const palette = TONE_STYLES[tone];
  const pressAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    if (disabled) {
      return;
    }
    Animated.timing(pressAnim, {
      toValue: 1,
      duration: motion.duration.pressIn,
      easing: motion.easing.out,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressAnim, {
      toValue: 0,
      ...motion.spring.button,
    }).start();
  };

  const translateY = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 4],
  });
  const scale = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.985],
  });

  return (
    <View style={[styles.wrapper, disabled && styles.wrapperDisabled, style]}>
      <View pointerEvents="none" style={styles.shadow} />
      <Animated.View style={{ transform: [{ translateY }, { scale }] }}>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            size === 'sm' ? styles.buttonSm : styles.buttonMd,
            { backgroundColor: palette.bg },
            pressed && !disabled && { backgroundColor: palette.pressedBg },
          ]}
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityState={{ disabled }}
        >
          <Text
            style={[
              styles.label,
              size === 'sm' ? styles.labelSm : styles.labelMd,
              { color: palette.text },
            ]}
          >
            {label}
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    paddingBottom: 5,
  },
  wrapperDisabled: {
    opacity: 0.45,
  },
  shadow: {
    position: 'absolute',
    top: 5,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.ink,
  },
  button: {
    borderRadius: theme.radius.md,
    borderWidth: theme.borderWidth.strong,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonMd: {
    minHeight: 56,
    paddingHorizontal: theme.spacing.lg,
  },
  buttonSm: {
    minHeight: 50,
    paddingHorizontal: theme.spacing.sm,
  },
  label: {
    fontFamily: theme.fonts.displayBold,
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  labelMd: {
    fontSize: theme.fontSize.subtitle,
  },
  labelSm: {
    fontSize: theme.fontSize.body,
  },
});

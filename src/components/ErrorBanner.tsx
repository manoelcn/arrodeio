import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { motion, USE_NATIVE_DRIVER } from '../theme/motion';
import { theme } from '../theme/theme';

interface ErrorBannerProps {
  readonly message: string;
  readonly compact?: boolean;
}

export function ErrorBanner({ message, compact = false }: ErrorBannerProps) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    anim.setValue(0);
    const animation = Animated.timing(anim, {
      toValue: 1,
      duration: motion.duration.fast,
      easing: motion.easing.out,
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    animation.start();
    return () => {
      animation.stop();
    };
  }, [message, anim]);

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-6, 0],
  });

  return (
    <Animated.View
      style={[
        styles.box,
        compact && styles.boxCompact,
        { opacity: anim, transform: [{ translateY }] },
      ]}
      accessibilityRole="alert"
    >
      <Text style={[styles.text, compact && styles.textCompact]}>{message}</Text>
    </Animated.View>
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

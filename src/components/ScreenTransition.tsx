import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { motion, USE_NATIVE_DRIVER } from '../theme/motion';

export type ScreenTransitionVariant = 'forward' | 'back' | 'pop' | 'fade';

interface ScreenTransitionProps {
  readonly children: React.ReactNode;
  readonly variant?: ScreenTransitionVariant;
  readonly style?: StyleProp<ViewStyle>;
}

const SLIDE_DISTANCE = 26;
const LIFT_DISTANCE = 14;

export function ScreenTransition({
  children,
  variant = 'forward',
  style,
}: ScreenTransitionProps) {
  const initialOpacity = 0;
  const initialTranslateX =
    variant === 'forward'
      ? SLIDE_DISTANCE
      : variant === 'back'
        ? -SLIDE_DISTANCE
        : 0;
  const initialTranslateY =
    variant === 'pop' ? LIFT_DISTANCE : variant === 'fade' ? 10 : 0;
  const initialScale = variant === 'pop' ? 0.94 : 1;

  const opacity = useRef(new Animated.Value(initialOpacity)).current;
  const translateX = useRef(new Animated.Value(initialTranslateX)).current;
  const translateY = useRef(new Animated.Value(initialTranslateY)).current;
  const scale = useRef(new Animated.Value(initialScale)).current;

  useEffect(() => {
    const animations: Animated.CompositeAnimation[] = [
      Animated.timing(opacity, {
        toValue: 1,
        duration:
          variant === 'pop' ? motion.duration.reveal : motion.duration.screen,
        easing: motion.easing.out,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ];

    if (initialTranslateX !== 0) {
      animations.push(
        Animated.timing(translateX, {
          toValue: 0,
          duration: motion.duration.screen,
          easing: motion.easing.out,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      );
    }

    if (initialTranslateY !== 0) {
      animations.push(
        variant === 'pop'
          ? Animated.spring(translateY, {
              toValue: 0,
              ...motion.spring.pop,
            })
          : Animated.timing(translateY, {
              toValue: 0,
              duration: motion.duration.screen,
              easing: motion.easing.out,
              useNativeDriver: USE_NATIVE_DRIVER,
            }),
      );
    }

    if (initialScale !== 1) {
      animations.push(
        Animated.spring(scale, {
          toValue: 1,
          ...motion.spring.pop,
        }),
      );
    }

    const composite = Animated.parallel(animations);
    composite.start();

    return () => {
      composite.stop();
    };
  }, [
    initialScale,
    initialTranslateX,
    initialTranslateY,
    opacity,
    scale,
    translateX,
    translateY,
    variant,
  ]);

  return (
    <Animated.View
      style={[
        styles.container,
        style,
        {
          opacity,
          transform: [{ translateX }, { translateY }, { scale }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

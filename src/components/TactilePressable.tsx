import React, { useRef } from 'react';
import {
  Animated,
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { motion, USE_NATIVE_DRIVER } from '../theme/motion';

export interface TactilePressableProps
  extends Omit<PressableProps, 'style' | 'children'> {
  readonly children: React.ReactNode;
  readonly style?: StyleProp<ViewStyle>;
  readonly pressedStyle?: StyleProp<ViewStyle>;
  readonly containerStyle?: StyleProp<ViewStyle>;
  /** Deslocamento horizontal ao pressionar (ex.: cartões com sombra diagonal). */
  readonly pressTranslateX?: number;
  /** Deslocamento vertical ao pressionar (ex.: botões táteis estilo cordel). */
  readonly pressTranslateY?: number;
  /** Escala sutil ao pressionar (padrão 0.97). */
  readonly pressScale?: number;
}

export function TactilePressable({
  children,
  style,
  pressedStyle,
  containerStyle,
  pressTranslateX = 0,
  pressTranslateY = 1.5,
  pressScale = 0.97,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}: TactilePressableProps) {
  const pressAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = (event: GestureResponderEvent) => {
    if (!disabled) {
      Animated.timing(pressAnim, {
        toValue: 1,
        duration: motion.duration.pressIn,
        easing: motion.easing.out,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start();
    }
    onPressIn?.(event);
  };

  const handlePressOut = (event: GestureResponderEvent) => {
    Animated.spring(pressAnim, {
      toValue: 0,
      ...motion.spring.button,
    }).start();
    onPressOut?.(event);
  };

  const translateX = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, pressTranslateX],
  });
  const translateY = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, pressTranslateY],
  });
  const scale = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, pressScale],
  });

  return (
    <Animated.View
      style={[
        containerStyle,
        {
          transform: [{ translateX }, { translateY }, { scale }],
        },
      ]}
    >
      <Pressable
        disabled={disabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={({ pressed }) => [style, pressed && !disabled && pressedStyle]}
        {...rest}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

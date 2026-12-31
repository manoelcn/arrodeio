import { Easing, Platform } from 'react-native';

export const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export const motion = {
  duration: {
    pressIn: 70,
    fast: 150,
    screen: 240,
    reveal: 280,
    modal: 220,
  },
  easing: {
    out: Easing.out(Easing.cubic),
    inOut: Easing.inOut(Easing.cubic),
  },
  spring: {
    button: {
      tension: 300,
      friction: 20,
      useNativeDriver: USE_NATIVE_DRIVER,
    },
    pop: {
      tension: 210,
      friction: 17,
      useNativeDriver: USE_NATIVE_DRIVER,
    },
    gentle: {
      tension: 160,
      friction: 18,
      useNativeDriver: USE_NATIVE_DRIVER,
    },
  },
} as const;

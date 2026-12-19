import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { theme } from '../theme/theme';

const PATTERN_ID = 'cordel-paper-dots';

export function CordelBackground() {
  return (
    <View
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, styles.container]}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern
            id={PATTERN_ID}
            width={20}
            height={20}
            patternUnits="userSpaceOnUse"
          >
            <Circle cx={10} cy={10} r={1.1} fill={theme.colors.borderSubtle} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${PATTERN_ID})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
  },
});

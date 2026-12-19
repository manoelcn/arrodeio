import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Platform,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Rect } from 'react-native-svg';

const WEB_SVG_STYLE: StyleProp<ViewStyle> =
  Platform.OS === 'web'
    ? ({ shapeRendering: 'crispEdges' } as unknown as ViewStyle)
    : undefined;

export type SpriteName = 'civil' | 'desenrolado' | 'aluado' | 'cactus' | 'mystery';

const PIXEL_COLORS: Record<string, string> = {
  K: '#1F1629', // Tinta / Outline / Cabelo escuro
  k: '#3E2D52', // Brilho cabelo escuro
  B: '#6E3F28', // Pele negra retinta
  b: '#4E2A19', // Pele negra sombra
  M: '#C68652', // Pele parda / morena
  m: '#9E6337', // Pele parda sombra
  S: '#F4C29F', // Pele clara
  s: '#D89B73', // Pele clara sombra
  o: '#F472B6', // Bochecha rosada
  W: '#FFFFFF', // Branco
  H: '#C97B36', // Cabelo castanho-acobreado / Couro claro
  h: '#8F4D1E', // Couro escuro
  G: '#2D936C', // Verde Mandacaru (Civil)
  g: '#1E6B4D', // Verde sombra
  Y: '#F4A926', // Ouro / Sol
  R: '#E63946', // Vermelho Pimenta (Desenrolado)
  r: '#A82032', // Vermelho sombra
  C: '#38BDF8', // Brilho óculos
  D: '#334155', // Jeans escuro
  P: '#7C5CFF', // Roxo Luar (Aluado)
  p: '#4C35A8', // Roxo sombra
  L: '#FDE047', // Lua / Estrela amarela
  F: '#F43F5E', // Flor
};

const SPRITES: Record<SpriteName, readonly string[]> = {
  // CIVIL: Rosa do Sertão
  civil: [
    '....KKKKKKKK....',
    '..KKkKKKKKKkKK..',
    '.KKkKKKKKKKYYFK.',
    '.KKKKKKKKKKKYYK.',
    '.KKKBBBBBBBBKKK.',
    '.KKBBBBBBBBBBKK.',
    '.KYBBKBBBBKBBYK.',
    '.KKBBbBBBBbBBKK.',
    '..KBBBWWWWBBBK..',
    '...KBBBBBBBBK...',
    '..KGGYYYYYYGGK..',
    '.KGGGGGGGGGGGGK.',
    '.KBKGGGGGGGGKBK.',
    '.KKKggggggggKKK.',
    '...KDDDKKDDDK...',
    '...KKKK..KKKK...',
  ],
  // DESENROLADO: Léo Desenrolado
  desenrolado: [
    '....KKKKKKKK....',
    '...KKkKKKKkKK...',
    '..KKkKKKKKKkKK..',
    '..KKKKKKKKKKKK..',
    '..KMMMMMMMMMMK..',
    '..KKKKKKKKKKKK..',
    '..KKCKKMMKKCKK..',
    '..KKKKKKKKKKKK..',
    '..KMMMMMMWWMmK..',
    '...KMMMMMMMMK...',
    '..KRRWYYYYWRRK..',
    '.KRRRRWWWWRRRRK.',
    '.KMKRRWWWWRRKMK.',
    '.KKKrrWWWWrrKKK.',
    '...KDDDKKDDDK...',
    '...KKKK..KKKK...',
  ],
  // ALUADO: Ninha da Lua
  aluado: [
    '......LL....L...',
    '.....LL.........',
    '......LL........',
    '....KKKKKKKK....',
    '...KPPPPPPPPK...',
    '..KPPHHHHHHPPK..',
    '..KPHWKSSKWHPK..',
    '..KPHWWSSWWHPK..',
    '..KPPSoKKoSPPK..',
    '...KPPSSSSPPK...',
    '..KPPPPYYPPPPK..',
    '.KPPPPPPPPPPPPK.',
    '.KSKPLPPPPLPKSK.',
    '.KKKppppppppKKK.',
    '...KpppKKpppK...',
    '...KKKK..KKKK...',
  ],
  // LOGO ICON: Mini Mandacaru com flor
  cactus: [
    '................',
    '.......FF.......',
    '......FYYF......',
    '......KKKK......',
    '.....KGGGGK.....',
    '..KK.KGGGGK.KK..',
    '.KGGKKGGGGKKGGK.',
    '.KGGGKGGGGKGGGK.',
    '.KGGGKGGGGKGGGK.',
    '.KGGGGGGGGGGGGK.',
    '..KKKKGGGGKKKK..',
    '.....KGGGGK.....',
    '.....KGGGGK.....',
    '....KggggggK....',
    '...KKKKKKKKKK...',
    '................',
  ],
  // NEUTRO / MISTÉRIO (Entrega secreta de Civil/Desenrolado sem revelar o papel)
  mystery: [
    '....KKKKKKKK....',
    '...KYYYYYYYYK...',
    '..KYYKKKKKKYYK..',
    '..KYKWWWWWKYK...',
    '..KYKWKKKKWKYK..',
    '..KYKKKKKKWKYK..',
    '..KYYYYKKKWKYK..',
    '...KKKKYYKWKYK..',
    '......KYKWKYK...',
    '......KYKKYK....',
    '......KYYYYK....',
    '......KKKKKK....',
    '......KYYYYK....',
    '......KYWWYK....',
    '......KYYYYK....',
    '.......KKKK.....',
  ],
};

interface PixelRun {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly color: string;
}

function buildRuns(matrix: readonly string[]): readonly PixelRun[] {
  const runs: PixelRun[] = [];
  for (let y = 0; y < matrix.length; y += 1) {
    const row = matrix[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const color = ch !== '.' ? PIXEL_COLORS[ch] : undefined;
      if (!color) {
        x += 1;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === ch) {
        end += 1;
      }
      runs.push({ x, y, width: end - x, color });
      x = end;
    }
  }
  return runs;
}

const PRECOMPUTED_RUNS: Record<SpriteName, readonly PixelRun[]> = {
  civil: buildRuns(SPRITES.civil),
  desenrolado: buildRuns(SPRITES.desenrolado),
  aluado: buildRuns(SPRITES.aluado),
  cactus: buildRuns(SPRITES.cactus),
  mystery: buildRuns(SPRITES.mystery),
};

export type PixelSpriteAnimation = false | 'bob' | 'bobSlow';

interface PixelSpriteProps {
  readonly name: SpriteName;
  /** Tamanho em pixels (preferencialmente múltiplo de 16, ex.: 32, 48, 64, 80, 96). */
  readonly size?: number;
  /** Animação em passos discretos (`pixelBob`) conforme o guia visual. */
  readonly animate?: PixelSpriteAnimation;
}

export function PixelSprite({
  name,
  size = 64,
  animate = false,
}: PixelSpriteProps) {
  const runs = useMemo(() => PRECOMPUTED_RUNS[name], [name]);
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animate) {
      translateY.setValue(0);
      return undefined;
    }

    const useNativeDriver = Platform.OS !== 'web';
    const steps =
      animate === 'bobSlow'
        ? [
            Animated.delay(800),
            Animated.timing(translateY, {
              toValue: -2.5,
              duration: 0,
              useNativeDriver,
            }),
            Animated.delay(800),
            Animated.timing(translateY, {
              toValue: -5,
              duration: 0,
              useNativeDriver,
            }),
            Animated.delay(800),
            Animated.timing(translateY, {
              toValue: 0,
              duration: 0,
              useNativeDriver,
            }),
          ]
        : [
            Animated.delay(900),
            Animated.timing(translateY, {
              toValue: -5,
              duration: 0,
              useNativeDriver,
            }),
            Animated.delay(900),
            Animated.timing(translateY, {
              toValue: 0,
              duration: 0,
              useNativeDriver,
            }),
          ];

    const animation = Animated.loop(Animated.sequence(steps));
    animation.start();

    return () => {
      animation.stop();
      translateY.setValue(0);
    };
  }, [animate, translateY]);

  const svg = (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      style={WEB_SVG_STYLE}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      {runs.map((run) => (
        <Rect
          key={`${run.y}-${run.x}`}
          x={run.x}
          y={run.y}
          width={run.width}
          height={1}
          fill={run.color}
        />
      ))}
    </Svg>
  );

  if (!animate) {
    return svg;
  }

  return (
    <Animated.View style={{ transform: [{ translateY }] }}>
      {svg}
    </Animated.View>
  );
}

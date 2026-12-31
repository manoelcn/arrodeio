import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import type { MatchPlayer } from '../game/types';
import { motion } from '../theme/motion';
import { theme } from '../theme/theme';
import { CordelCard } from './CordelCard';
import { PixelSprite } from './PixelSprite';

interface SecretRevealCardProps {
  readonly player: MatchPlayer;
  readonly isWordVisible: boolean;
  readonly wordHelperText: string;
}

export function SecretRevealCard({
  player,
  isWordVisible,
  wordHelperText,
}: SecretRevealCardProps) {
  const isAluadoVisible = isWordVisible && player.role === 'aluado';
  const hasMountedRef = useRef(false);
  const revealAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    revealAnim.setValue(0);
    const animation = Animated.spring(revealAnim, {
      toValue: 1,
      ...motion.spring.pop,
    });
    animation.start();
    return () => {
      animation.stop();
    };
  }, [isWordVisible, revealAnim]);

  const cardScale = revealAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.94, 1],
  });
  const cardTranslateY = revealAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [10, 0],
  });
  const cardOpacity = revealAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 1],
  });

  return (
    <Animated.View
      style={{
        opacity: cardOpacity,
        transform: [{ translateY: cardTranslateY }, { scale: cardScale }],
      }}
    >
      <CordelCard
        size="md"
        backgroundColor={
          isAluadoVisible ? theme.colors.night : theme.colors.surface
        }
        contentStyle={styles.cardContent}
      >
      {!isWordVisible ? (
        <>
          <View style={styles.passSpriteBox}>
            <PixelSprite name="mystery" size={56} />
          </View>
          <View style={styles.passNameBlock}>
            <Text style={styles.instructionLabel}>PASSE O CELULAR PARA</Text>
            <Text style={styles.playerName}>{player.name}</Text>
          </View>
          <Text style={styles.helperText}>
            Só <Text style={styles.helperBold}>{player.name}</Text> pode olhar a
            tela agora. Quando estiver pronto, toque no botão abaixo.
          </Text>
        </>
      ) : player.role === 'aluado' ? (
        <>
          <View style={styles.aluadoBadge}>
            <Text style={styles.aluadoBadgeText}>VOCÊ É O ALUADO!</Text>
          </View>
          <View style={[styles.spriteWrap, styles.aluadoSpriteWrap]}>
            <PixelSprite name="aluado" size={96} animate="bob" />
          </View>
          <View style={styles.aluadoInfoBox}>
            <Text style={styles.aluadoSubtitle}>Sem palavra!</Text>
            <Text style={styles.aluadoHelper}>
              Escute bem as dicas da galera, disfarce e tente descobrir a
              palavra dos Civis!
            </Text>
          </View>
        </>
      ) : (
        <>
          <View style={styles.secretTag}>
            <Text style={styles.secretTagText}>SUA PALAVRA SECRETA</Text>
          </View>
          <View style={styles.spriteWrap}>
            <PixelSprite name="mystery" size={80} />
          </View>
          <View style={styles.wordBox}>
            <Text style={styles.secretWord}>{player.word}</Text>
          </View>
          <Text style={styles.helperText}>{wordHelperText}</Text>
        </>
      )}
      </CordelCard>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cardContent: {
    padding: theme.spacing.lg,
    alignItems: 'center',
    gap: 14,
  },
  passSpriteBox: {
    width: 80,
    height: 80,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.sol,
    borderWidth: 2.5,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  passNameBlock: {
    alignItems: 'center',
    gap: 4,
  },
  instructionLabel: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 11,
    color: theme.colors.primary,
    textAlign: 'center',
  },
  playerName: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 32,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  secretTag: {
    backgroundColor: theme.colors.sol,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  secretTagText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 11,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  spriteWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  aluadoSpriteWrap: {
    paddingTop: 8,
    paddingBottom: 2,
  },
  wordBox: {
    width: '100%',
    backgroundColor: theme.colors.background,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.md,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  secretWord: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 32,
    color: theme.colors.primary,
    textAlign: 'center',
    letterSpacing: 0.4,
  },
  aluadoBadge: {
    backgroundColor: theme.colors.aluado,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  aluadoBadgeText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 12,
    color: theme.colors.primaryText,
    textAlign: 'center',
  },
  aluadoInfoBox: {
    width: '100%',
    backgroundColor: theme.colors.nightCard,
    borderWidth: 2,
    borderColor: 'rgba(124, 92, 255, 0.5)',
    borderRadius: theme.radius.md,
    padding: 14,
    gap: 6,
    alignItems: 'center',
  },
  aluadoSubtitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 22,
    color: theme.colors.sol,
    textAlign: 'center',
  },
  aluadoHelper: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.86)',
    textAlign: 'center',
    lineHeight: 19,
  },
  helperText: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 13,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  helperBold: {
    fontFamily: theme.fonts.sansExtraBold,
    color: theme.colors.ink,
  },
});

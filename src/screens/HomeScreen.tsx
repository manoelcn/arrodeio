import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PixelSprite, type SpriteName } from '../components/PixelSprite';
import { PrimaryButton } from '../components/PrimaryButton';
import { theme } from '../theme/theme';

interface HomeScreenProps {
  readonly onStartSession: () => void;
  readonly onOpenWordPairs: () => void;
  readonly onOpenHowToPlay: () => void;
}

interface CastMember {
  readonly sprite: SpriteName;
  readonly label: string;
  readonly tileBg: string;
  readonly badgeBg: string;
  readonly durationMs: number;
  readonly compactLabel?: boolean;
}

const CAST_MEMBERS: readonly CastMember[] = [
  {
    sprite: 'civil',
    label: 'CIVIL',
    tileBg: theme.colors.mandacaruSoft,
    badgeBg: theme.colors.mandacaru,
    durationMs: 900,
  },
  {
    sprite: 'desenrolado',
    label: 'DESENROLADO',
    tileBg: theme.colors.desenroladoSoft,
    badgeBg: theme.colors.desenrolado,
    durationMs: 1200,
    compactLabel: true,
  },
  {
    sprite: 'aluado',
    label: 'ALUADO',
    tileBg: theme.colors.night,
    badgeBg: theme.colors.aluado,
    durationMs: 900,
  },
];

function AnimatedCastMember({ member }: { readonly member: CastMember }) {
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: -4,
          duration: member.durationMs,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: member.durationMs,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver,
        }),
      ]),
    );
    animation.start();
    return () => {
      animation.stop();
    };
  }, [member.durationMs, translateY]);

  return (
    <View style={styles.castItem}>
      <Animated.View
        style={[
          styles.castTile,
          { backgroundColor: member.tileBg, transform: [{ translateY }] },
        ]}
      >
        <PixelSprite name={member.sprite} size={64} />
      </Animated.View>
      <View style={[styles.castBadge, { backgroundColor: member.badgeBg }]}>
        <Text
          style={[
            styles.castBadgeLabel,
            member.compactLabel && styles.castBadgeLabelCompact,
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {member.label}
        </Text>
      </View>
    </View>
  );
}

export function HomeScreen({
  onStartSession,
  onOpenWordPairs,
  onOpenHowToPlay,
}: HomeScreenProps) {
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      bounces={false}
    >
      {/* Topo: Marca */}
      <View style={styles.brandSection}>
        <View style={styles.brandBadgeWrapper}>
          <View style={styles.brandBadgeShadow} />
          <View style={styles.brandBadge}>
            <View style={styles.cactusIconBox}>
              <PixelSprite name="cactus" size={32} />
            </View>
            <Text style={styles.brandTitle}>ARRODEIO</Text>
          </View>
        </View>
        <Text style={styles.tagline}>O jogo de impostor do nosso jeito</Text>
      </View>

      {/* Centro: Palco do Elenco + Chamada */}
      <View style={styles.stageCardWrapper}>
        <View style={styles.stageCardShadow} />
        <View style={styles.stageCard}>
          <View style={styles.castRow}>
            {CAST_MEMBERS.map((member) => (
              <AnimatedCastMember key={member.sprite} member={member} />
            ))}
          </View>

          <View style={styles.dashedDividerWrapper}>
            <View style={styles.dashedDivider} />
          </View>

          <View style={styles.calloutBlock}>
            <Text style={styles.calloutTitle}>
              Descubra quem tá só arrodeando!
            </Text>
            <Text style={styles.calloutBody}>
              Dê sua dica sem entregar o ouro e pegue quem tá só arrodeando.
            </Text>
          </View>
        </View>
      </View>

      {/* Base: Ações Principais */}
      <View style={styles.actions}>
        <PrimaryButton
          label="Nova Sessão"
          tone="barro"
          onPress={onStartSession}
        />

        <View style={styles.secondaryRow}>
          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              styles.wordsButton,
              pressed && styles.actionButtonPressed,
            ]}
            onPress={onOpenWordPairs}
            accessibilityRole="button"
          >
            <Text style={styles.actionButtonLabel}>📚 Palavras</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              styles.howToPlayButton,
              pressed && styles.howToPlayButtonPressed,
            ]}
            onPress={onOpenHowToPlay}
            accessibilityRole="button"
          >
            <Text style={styles.actionButtonLabel}>❓ Como jogar</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
    backgroundColor: theme.colors.background,
    gap: 20,
  },
  brandSection: {
    alignItems: 'center',
    paddingTop: 8,
    gap: 10,
  },
  brandBadgeWrapper: {
    position: 'relative',
    paddingRight: 4,
    paddingBottom: 4,
  },
  brandBadgeShadow: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: 0,
    bottom: 0,
    borderRadius: 16,
    backgroundColor: theme.colors.ink,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: theme.colors.ink,
  },
  cactusIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: theme.colors.sol,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitle: {
    fontFamily: theme.fonts.pixel,
    fontSize: 26,
    lineHeight: 30,
    color: theme.colors.ink,
    letterSpacing: 0.4,
  },
  tagline: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 13,
    color: theme.colors.primary,
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  stageCardWrapper: {
    position: 'relative',
    paddingRight: 6,
    paddingBottom: 6,
  },
  stageCardShadow: {
    position: 'absolute',
    top: 6,
    left: 6,
    right: 0,
    bottom: 0,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.ink,
  },
  stageCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    paddingHorizontal: 18,
    paddingVertical: 20,
    alignItems: 'center',
    gap: 18,
  },
  castRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 8,
    paddingTop: 4,
  },
  castItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  castTile: {
    width: 72,
    height: 72,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  castBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: theme.colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  castBadgeLabel: {
    fontFamily: theme.fonts.pixel,
    fontSize: 8.5,
    lineHeight: 11,
    color: theme.colors.primaryText,
  },
  castBadgeLabelCompact: {
    fontSize: 8,
  },
  dashedDividerWrapper: {
    width: '100%',
    height: 2,
    overflow: 'hidden',
    marginTop: 2,
  },
  dashedDivider: {
    width: '100%',
    height: 4,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(31, 22, 41, 0.16)',
  },
  calloutBlock: {
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 4,
  },
  calloutTitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 18,
    lineHeight: 23,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  calloutBody: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 12.5,
    lineHeight: 18,
    color: 'rgba(31, 22, 41, 0.65)',
    textAlign: 'center',
  },
  actions: {
    gap: 12,
    paddingBottom: 4,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: theme.radius.md,
    ...theme.buttonFrame,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
  },
  wordsButton: {
    backgroundColor: theme.colors.surface,
  },
  howToPlayButton: {
    backgroundColor: theme.colors.sol,
  },
  actionButtonPressed: {
    ...theme.buttonFramePressed,
    backgroundColor: theme.colors.surfaceMuted,
  },
  howToPlayButtonPressed: {
    ...theme.buttonFramePressed,
    backgroundColor: theme.colors.solPressed,
  },
  actionButtonLabel: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.ink,
  },
});

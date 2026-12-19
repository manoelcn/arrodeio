import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { CordelCard } from '../components/CordelCard';
import {
  PixelSprite,
  type PixelSpriteAnimation,
  type SpriteName,
} from '../components/PixelSprite';
import { PrimaryButton } from '../components/PrimaryButton';
import { RoleBadge } from '../components/RoleBadge';
import type { Role } from '../game/types';
import { theme } from '../theme/theme';

interface HomeScreenProps {
  readonly onStartSession: () => void;
  readonly onOpenWordPairs: () => void;
  readonly onOpenHowToPlay: () => void;
}

interface CastMember {
  readonly role: Role;
  readonly sprite: SpriteName;
  readonly tileBg: string;
  readonly animate: PixelSpriteAnimation;
}

const CAST_MEMBERS: readonly CastMember[] = [
  {
    role: 'civil',
    sprite: 'civil',
    tileBg: theme.colors.mandacaruSoft,
    animate: 'bob',
  },
  {
    role: 'desenrolado',
    sprite: 'desenrolado',
    tileBg: theme.colors.desenroladoSoft,
    animate: 'bobSlow',
  },
  {
    role: 'aluado',
    sprite: 'aluado',
    tileBg: theme.colors.night,
    animate: 'bob',
  },
];

export function HomeScreen({
  onStartSession,
  onOpenWordPairs,
  onOpenHowToPlay,
}: HomeScreenProps) {
  return (
    <ScrollView contentContainerStyle={styles.container} bounces={false}>
      {/* Topo: Marca */}
      <View style={styles.brandSection}>
        <CordelCard size="sm" radius={16} contentStyle={styles.brandBadge}>
          <View style={styles.cactusIconBox}>
            <PixelSprite name="cactus" size={32} />
          </View>
          <Text style={styles.brandTitle}>ARRODEIO</Text>
        </CordelCard>
        <Text style={styles.tagline}>O jogo de dedução do nosso jeito</Text>
      </View>

      {/* Centro: Palco do Elenco + Chamada */}
      <CordelCard size="md" contentStyle={styles.stageCard}>
        <View style={styles.castRow}>
          {CAST_MEMBERS.map((member) => (
            <View key={member.role} style={styles.castItem}>
              <View
                style={[styles.castTile, { backgroundColor: member.tileBg }]}
              >
                <PixelSprite
                  name={member.sprite}
                  size={64}
                  animate={member.animate}
                />
              </View>
              <RoleBadge role={member.role} size="xs" />
            </View>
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
      </CordelCard>

      {/* Base: Ações Principais */}
      <View style={styles.actions}>
        <PrimaryButton
          label="Nova Sessão"
          tone="barro"
          onPress={onStartSession}
        />

        <View style={styles.secondaryRow}>
          <PrimaryButton
            label="📚 Palavras"
            tone="surface"
            size="sm"
            style={styles.secondaryButton}
            onPress={onOpenWordPairs}
          />

          <PrimaryButton
            label="❓ Como jogar"
            tone="sol"
            size="sm"
            style={styles.secondaryButton}
            onPress={onOpenHowToPlay}
          />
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
    gap: 20,
  },
  brandSection: {
    alignItems: 'center',
    paddingTop: 8,
    gap: 10,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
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
  stageCard: {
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
  secondaryButton: {
    flex: 1,
  },
});

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PixelSprite } from '../components/PixelSprite';
import { PrimaryButton } from '../components/PrimaryButton';
import { theme } from '../theme/theme';

interface HomeScreenProps {
  readonly savedPlayerNames: readonly string[];
  readonly onStartSession: () => void;
  readonly onOpenWordPairs: () => void;
  readonly onOpenHowToPlay: () => void;
}

function formatSavedNamesPreview(names: readonly string[]): string {
  if (names.length <= 3) {
    return names.join(', ');
  }
  return `${names.slice(0, 3).join(', ')}...`;
}

export function HomeScreen({
  savedPlayerNames,
  onStartSession,
  onOpenWordPairs,
  onOpenHowToPlay,
}: HomeScreenProps) {
  const validSavedNames = savedPlayerNames.filter((name) => name.trim().length > 0);
  const hasSavedGroup = validSavedNames.length > 0;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      bounces={false}
    >
      <View style={styles.hero}>
        <View style={styles.logoBadge}>
          <PixelSprite name="cactus" size={64} />
        </View>

        <View style={styles.titleBlock}>
          <Text style={styles.title}>ARRODEIO</Text>
          <Text style={styles.tagline}>Dedução e palavras na roda</Text>
        </View>

        <View style={styles.castRow}>
          <View style={styles.castTile}>
            <PixelSprite name="civil" size={32} />
          </View>
          <View style={styles.castTile}>
            <PixelSprite name="desenrolado" size={32} />
          </View>
          <View style={styles.castTile}>
            <PixelSprite name="aluado" size={32} />
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        {hasSavedGroup ? (
          <View style={styles.savedGroupBanner}>
            <Text style={styles.savedGroupText}>
              Último grupo salvo:{' '}
              <Text style={styles.savedGroupCount}>
                {validSavedNames.length}{' '}
                {validSavedNames.length === 1 ? 'jogador' : 'jogadores'}
              </Text>{' '}
              ({formatSavedNamesPreview(validSavedNames)})
            </Text>
          </View>
        ) : null}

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

        <Text style={styles.footer}>
          100% Offline • Sem anúncios • Open Source (MIT)
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.xl,
    paddingBottom: theme.spacing.md,
    backgroundColor: theme.colors.background,
    gap: theme.spacing.xl,
  },
  hero: {
    alignItems: 'center',
    paddingTop: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  logoBadge: {
    width: 84,
    height: 84,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.sol,
    borderWidth: 3,
    borderRightWidth: 5,
    borderBottomWidth: 5,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleBlock: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    fontFamily: theme.fonts.pixel,
    fontSize: 32,
    color: theme.colors.ink,
    letterSpacing: 1.2,
    lineHeight: 38,
  },
  tagline: {
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.primary,
  },
  castRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  castTile: {
    width: 48,
    height: 48,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actions: {
    gap: theme.spacing.sm,
    paddingBottom: theme.spacing.xs,
  },
  savedGroupBanner: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: theme.radius.sm,
    borderWidth: 2,
    borderColor: 'rgba(31, 22, 41, 0.14)',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 10,
  },
  savedGroupText: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 19,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  savedGroupCount: {
    fontFamily: theme.fonts.sansExtraBold,
    color: theme.colors.ink,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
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
  footer: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    color: 'rgba(31, 22, 41, 0.5)',
    textAlign: 'center',
    marginTop: 4,
  },
});

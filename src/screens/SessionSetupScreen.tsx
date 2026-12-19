import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CompactButton } from '../components/CompactButton';
import { ErrorBanner } from '../components/ErrorBanner';
import { PixelSprite } from '../components/PixelSprite';
import { PrimaryButton } from '../components/PrimaryButton';
import { SecondaryButton } from '../components/SecondaryButton';
import { RoleDistributionCard } from '../components/setup/RoleDistributionCard';
import { ScoreboardCard } from '../components/setup/ScoreboardCard';
import { WordPairDeckCard } from '../components/setup/WordPairDeckCard';
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  suggestedRoleDistribution,
  validatePlayerNames,
  validateRoleDistribution,
} from '../game/engine';
import {
  PLAYER_VALIDATION_ERROR_TEXT,
  ROLE_DISTRIBUTION_ERROR_TEXT,
} from '../game/labels';
import type {
  RoleCounts,
  ScoreboardEntry,
  WordPairDeckFilter,
} from '../game/types';
import { theme } from '../theme/theme';

interface SessionSetupScreenProps {
  readonly initialNames: readonly string[];
  readonly initialRoleCounts?: RoleCounts | null;
  readonly scoreboard?: readonly ScoreboardEntry[];
  readonly deckFilter: WordPairDeckFilter;
  readonly defaultPairsCount: number;
  readonly customPairsCount: number;
  readonly onChangeDeckFilter: (filter: WordPairDeckFilter) => void;
  readonly onOpenWordPairs: (
    draftNames: string[],
    draftRoleCounts: RoleCounts,
  ) => void;
  readonly onOpenHowToPlay: () => void;
  readonly onBackToHome?: () => void;
  readonly onStartMatch: (playerNames: string[], roleCounts: RoleCounts) => void;
}

export function SessionSetupScreen({
  initialNames,
  initialRoleCounts = null,
  scoreboard = [],
  deckFilter,
  defaultPairsCount,
  customPairsCount,
  onChangeDeckFilter,
  onOpenWordPairs,
  onOpenHowToPlay,
  onBackToHome,
  onStartMatch,
}: SessionSetupScreenProps) {
  const hasUserEditedRef = useRef(initialRoleCounts !== null);
  const [names, setNames] = useState<string[]>(() =>
    initialNames.length >= MIN_PLAYERS
      ? [...initialNames]
      : ['', '', ''],
  );
  const [roleCounts, setRoleCounts] = useState<RoleCounts>(() => {
    if (initialRoleCounts) {
      return initialRoleCounts;
    }
    const initialCount =
      initialNames.length >= MIN_PLAYERS ? initialNames.length : MIN_PLAYERS;
    const suggested = suggestedRoleDistribution(initialCount);
    return { desenrolados: suggested.desenrolados, aluados: suggested.aluados };
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (hasUserEditedRef.current || initialNames.length < MIN_PLAYERS) {
      return;
    }
    setNames([...initialNames]);
    const suggested = suggestedRoleDistribution(initialNames.length);
    setRoleCounts({ desenrolados: suggested.desenrolados, aluados: suggested.aluados });
  }, [initialNames]);

  const civilCount = names.length - roleCounts.desenrolados - roleCounts.aluados;
  const roleValidation = validateRoleDistribution(names.length, roleCounts);

  const syncSuggestedRoles = (nextPlayerCount: number) => {
    const suggested = suggestedRoleDistribution(nextPlayerCount);
    setRoleCounts({ desenrolados: suggested.desenrolados, aluados: suggested.aluados });
  };

  const handleChangeName = (index: number, value: string) => {
    hasUserEditedRef.current = true;
    setNames((current) =>
      current.map((item, i) => (i === index ? value : item)),
    );
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleAddPlayer = () => {
    if (names.length >= MAX_PLAYERS) {
      return;
    }
    hasUserEditedRef.current = true;
    const nextLength = names.length + 1;
    setNames((current) => [...current, '']);
    syncSuggestedRoles(nextLength);
    setErrorMessage(null);
  };

  const handleRemovePlayer = (index: number) => {
    if (names.length <= MIN_PLAYERS) {
      return;
    }
    hasUserEditedRef.current = true;
    const nextLength = names.length - 1;
    setNames((current) => current.filter((_, i) => i !== index));
    syncSuggestedRoles(nextLength);
    setErrorMessage(null);
  };

  const handleAdjustRole = (role: 'desenrolados' | 'aluados', delta: -1 | 1) => {
    hasUserEditedRef.current = true;
    setRoleCounts((current) => {
      const otherRole = role === 'desenrolados' ? 'aluados' : 'desenrolados';
      const maxForRole = Math.max(0, names.length - current[otherRole]);
      const nextValue = Math.max(0, Math.min(maxForRole, current[role] + delta));
      return { ...current, [role]: nextValue };
    });
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleStart = () => {
    const validation = validatePlayerNames(names);
    if (!validation.valid) {
      setErrorMessage(PLAYER_VALIDATION_ERROR_TEXT[validation.error]);
      return;
    }
    if (!roleValidation.valid) {
      setErrorMessage(ROLE_DISTRIBUTION_ERROR_TEXT[roleValidation.error]);
      return;
    }
    setErrorMessage(null);
    onStartMatch(validation.normalizedNames, roleCounts);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        {onBackToHome ? (
          <View style={styles.navRow}>
            <CompactButton
              label="← Início"
              tone="neutral"
              onPress={onBackToHome}
            />
            <CompactButton
              label="Como jogar"
              tone="sol"
              onPress={onOpenHowToPlay}
            />
          </View>
        ) : null}

        <View style={styles.headerTopRow}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <PixelSprite name="cactus" size={32} />
            </View>
            <View>
              <Text style={styles.title}>Arrodeio</Text>
              <Text style={styles.tagline}>Dedução e palavras na roda</Text>
            </View>
          </View>
          {!onBackToHome ? (
            <CompactButton
              label="Como jogar"
              tone="sol"
              onPress={onOpenHowToPlay}
            />
          ) : null}
        </View>

        <View style={styles.castStrip}>
          <View style={styles.castTile}>
            <PixelSprite name="civil" size={32} />
          </View>
          <View style={styles.castTile}>
            <PixelSprite name="desenrolado" size={32} />
          </View>
          <View style={[styles.castTile, styles.castTileNight]}>
            <PixelSprite name="aluado" size={32} />
          </View>
          <Text style={styles.subtitle}>
            Configure os jogadores da sessão ({MIN_PLAYERS} a {MAX_PLAYERS})
          </Text>
        </View>
      </View>

      <ScoreboardCard scoreboard={scoreboard} />

      <RoleDistributionCard
        playerCount={names.length}
        roleCounts={roleCounts}
        civilCount={civilCount}
        roleValidation={roleValidation}
        onAdjustRole={handleAdjustRole}
      />

      <WordPairDeckCard
        deckFilter={deckFilter}
        defaultPairsCount={defaultPairsCount}
        customPairsCount={customPairsCount}
        onChangeDeckFilter={onChangeDeckFilter}
        onOpenWordPairs={() => onOpenWordPairs(names, roleCounts)}
      />

      <View style={styles.playersCard}>
        <Text style={styles.playersTitle}>
          Jogadores ({names.length}/{MAX_PLAYERS})
        </Text>
        <View style={styles.list}>
          {names.map((name, index) => (
            <View key={`slot-${index}`} style={styles.playerRow}>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={(value) => handleChangeName(index, value)}
                placeholder={`Jogador ${index + 1}`}
                placeholderTextColor={theme.colors.textSecondary}
                accessibilityLabel={`Nome do jogador ${index + 1}`}
                autoCapitalize="words"
                returnKeyType="next"
              />
              {names.length > MIN_PLAYERS ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.removeButton,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={() => handleRemovePlayer(index)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remover jogador ${index + 1}`}
                >
                  <Text style={styles.removeButtonText}>Remover</Text>
                </Pressable>
              ) : null}
            </View>
          ))}
        </View>

        <SecondaryButton
          label="+ Adicionar jogador"
          onPress={handleAddPlayer}
          disabled={names.length >= MAX_PLAYERS}
        />
      </View>

      {errorMessage ? <ErrorBanner message={errorMessage} /> : null}

      <PrimaryButton
        label="Iniciar partida"
        onPress={handleStart}
        disabled={!roleValidation.valid}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
  header: {
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    flexShrink: 1,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.sol,
    ...theme.cardFrameSm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 22,
    color: theme.colors.ink,
    letterSpacing: 0.4,
    lineHeight: 28,
  },
  tagline: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 11,
    color: theme.colors.primary,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  castStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.surface,
    ...theme.cardFrameSm,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
  },
  castTile: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.colors.background,
    borderWidth: 1.5,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  castTileNight: {
    backgroundColor: theme.colors.night,
  },
  subtitle: {
    flex: 1,
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
    lineHeight: 19,
  },
  playersCard: {
    backgroundColor: theme.colors.surface,
    ...theme.cardFrame,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  playersTitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.text,
  },
  list: {
    gap: theme.spacing.sm,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 50,
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.ink,
    borderWidth: 2,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    fontFamily: theme.fonts.sansBold,
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
  },
  removeButton: {
    minHeight: 50,
    paddingHorizontal: theme.spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.dangerBg,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderBottomWidth: 3.5,
  },
  removeButtonText: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: theme.fontSize.caption,
    color: theme.colors.danger,
  },
  buttonPressed: {
    borderBottomWidth: 2,
    transform: [{ translateY: 1.5 }],
  },
});

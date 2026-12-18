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
        <View style={styles.headerTopRow}>
          <Text style={styles.title}>Arrodeio</Text>
          <CompactButton label="Como jogar" onPress={onOpenHowToPlay} />
        </View>
        <Text style={styles.subtitle}>
          Configure os jogadores da sessão ({MIN_PLAYERS} a {MAX_PLAYERS})
        </Text>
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
    gap: theme.spacing.xs,
    marginTop: theme.spacing.sm,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  title: {
    fontSize: theme.fontSize.hero,
    fontWeight: '800',
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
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
    minHeight: 54,
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
  },
  removeButton: {
    minHeight: 54,
    paddingHorizontal: theme.spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  removeButtonText: {
    fontSize: theme.fontSize.caption,
    fontWeight: '700',
    color: theme.colors.danger,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});

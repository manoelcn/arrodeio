import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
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
import { normalizePlayerKey } from '../game/normalizeWord';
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
    initialNames.filter((name) => name.trim().length > 0),
  );
  const [newPlayerName, setNewPlayerName] = useState('');
  const [roleCounts, setRoleCounts] = useState<RoleCounts>(() => {
    if (initialRoleCounts) {
      return initialRoleCounts;
    }
    const baseCount = Math.max(
      MIN_PLAYERS,
      initialNames.filter((name) => name.trim().length > 0).length,
    );
    const suggested = suggestedRoleDistribution(baseCount);
    return { desenrolados: suggested.desenrolados, aluados: suggested.aluados };
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (hasUserEditedRef.current) {
      return;
    }
    const validInitial = initialNames.filter((name) => name.trim().length > 0);
    if (validInitial.length === 0) {
      return;
    }
    setNames(validInitial);
    const suggested = suggestedRoleDistribution(
      Math.max(MIN_PLAYERS, validInitial.length),
    );
    setRoleCounts({
      desenrolados: suggested.desenrolados,
      aluados: suggested.aluados,
    });
  }, [initialNames]);

  const effectiveCount = names.length;
  const civilCount = effectiveCount - roleCounts.desenrolados - roleCounts.aluados;
  const roleValidation = validateRoleDistribution(
    Math.max(MIN_PLAYERS, effectiveCount),
    roleCounts,
  );

  const syncSuggestedRoles = (nextPlayerCount: number) => {
    const suggested = suggestedRoleDistribution(
      Math.max(MIN_PLAYERS, nextPlayerCount),
    );
    setRoleCounts({
      desenrolados: suggested.desenrolados,
      aluados: suggested.aluados,
    });
  };

  const handleAddPlayer = () => {
    const trimmed = newPlayerName.trim();
    if (!trimmed) {
      setErrorMessage('Digite um nome antes de adicionar.');
      return;
    }
    if (names.length >= MAX_PLAYERS) {
      setErrorMessage(`Máximo de ${MAX_PLAYERS} jogadores atingido.`);
      return;
    }
    const key = normalizePlayerKey(trimmed);
    if (names.some((existing) => normalizePlayerKey(existing) === key)) {
      setErrorMessage('Já existe um jogador com esse nome.');
      return;
    }

    hasUserEditedRef.current = true;
    const nextNames = [...names, trimmed];
    setNames(nextNames);
    setNewPlayerName('');
    syncSuggestedRoles(nextNames.length);
    setErrorMessage(null);
  };

  const handleRemovePlayer = (index: number) => {
    hasUserEditedRef.current = true;
    const nextNames = names.filter((_, i) => i !== index);
    setNames(nextNames);
    syncSuggestedRoles(nextNames.length);
    setErrorMessage(null);
  };

  const handleAdjustRole = (role: 'desenrolados' | 'aluados', delta: -1 | 1) => {
    hasUserEditedRef.current = true;
    setRoleCounts((current) => {
      const otherRole = role === 'desenrolados' ? 'aluados' : 'desenrolados';
      const maxForRole = Math.max(
        0,
        Math.max(MIN_PLAYERS, names.length) - current[otherRole],
      );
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
    const currentRoleValidation = validateRoleDistribution(
      validation.normalizedNames.length,
      roleCounts,
    );
    if (!currentRoleValidation.valid) {
      setErrorMessage(ROLE_DISTRIBUTION_ERROR_TEXT[currentRoleValidation.error]);
      return;
    }
    setErrorMessage(null);
    onStartMatch(validation.normalizedNames, roleCounts);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        {onBackToHome ? (
          <Pressable
            onPress={onBackToHome}
            accessibilityRole="button"
            style={styles.backHit}
          >
            <Text style={styles.backText}>← Início</Text>
          </Pressable>
        ) : (
          <View style={styles.topBarSpacer} />
        )}

        <Text style={styles.topBarTitle}>NOVA SESSÃO</Text>

        <Pressable
          onPress={onOpenHowToPlay}
          accessibilityRole="button"
          accessibilityLabel="Como jogar"
          style={({ pressed }) => [
            styles.helpButton,
            pressed && styles.helpButtonPressed,
          ]}
        >
          <Text style={styles.helpButtonText}>?</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <ScoreboardCard scoreboard={scoreboard} />

        {/* Jogadores */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>
              Jogadores ({names.length}/{MAX_PLAYERS})
            </Text>
            <Text style={styles.minHint}>Mín. {MIN_PLAYERS}</Text>
          </View>

          <View style={styles.addRow}>
            <TextInput
              style={styles.input}
              value={newPlayerName}
              onChangeText={(value) => {
                setNewPlayerName(value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="Nome do jogador..."
              placeholderTextColor={theme.colors.textSecondary}
              accessibilityLabel="Nome do jogador"
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={handleAddPlayer}
            />
            <Pressable
              style={({ pressed }) => [
                styles.addButton,
                names.length >= MAX_PLAYERS && styles.buttonDisabled,
                pressed && styles.addButtonPressed,
              ]}
              onPress={handleAddPlayer}
              disabled={names.length >= MAX_PLAYERS}
              accessibilityRole="button"
              accessibilityLabel="Adicionar jogador"
            >
              <Text style={styles.addButtonText}>+</Text>
            </Pressable>
          </View>

          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : null}

          {names.length === 0 ? (
            <Text style={styles.emptyPlayersHint}>
              Adicione pelo menos {MIN_PLAYERS} jogadores para começar.
            </Text>
          ) : (
            <View style={styles.chipsWrap}>
              {names.map((name, index) => (
                <View key={`${name}-${index}`} style={styles.playerChip}>
                  <Text style={styles.playerChipName}>{name}</Text>
                  <Pressable
                    onPress={() => handleRemovePlayer(index)}
                    accessibilityRole="button"
                    accessibilityLabel={`Remover ${name}`}
                    hitSlop={6}
                  >
                    <Text style={styles.playerChipRemove}>×</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>

        <RoleDistributionCard
          playerCount={effectiveCount}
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
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          label="Começar Partida →"
          onPress={handleStart}
          disabled={names.length >= MIN_PLAYERS && !roleValidation.valid}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.ink,
  },
  backHit: {
    paddingVertical: 4,
    paddingRight: 8,
  },
  backText: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  topBarSpacer: {
    width: 48,
  },
  topBarTitle: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 13,
    color: theme.colors.ink,
    letterSpacing: 0.4,
  },
  helpButton: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: theme.colors.sol,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helpButtonPressed: {
    backgroundColor: theme.colors.solPressed,
  },
  helpButtonText: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  container: {
    flexGrow: 1,
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.md,
    padding: 14,
    gap: 10,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 16,
    color: theme.colors.ink,
  },
  minHint: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    color: 'rgba(31, 22, 41, 0.5)',
  },
  addRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    minHeight: 42,
    backgroundColor: theme.colors.background,
    borderColor: 'rgba(31, 22, 41, 0.35)',
    borderWidth: 2,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 12,
    fontFamily: theme.fonts.sansBold,
    fontSize: 14,
    color: theme.colors.ink,
  },
  addButton: {
    minWidth: 44,
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.sol,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonPressed: {
    backgroundColor: theme.colors.solPressed,
  },
  addButtonText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 15,
    color: theme.colors.ink,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  errorText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 12,
    color: theme.colors.danger,
  },
  emptyPlayersHint: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: 12,
    color: theme.colors.textSecondary,
    paddingTop: 2,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 2,
  },
  playerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: theme.colors.background,
    borderWidth: 1.5,
    borderColor: 'rgba(31, 22, 41, 0.4)',
  },
  playerChipName: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  playerChipRemove: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 16,
    lineHeight: 18,
    color: theme.colors.danger,
  },
  footer: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: 8,
    paddingBottom: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderTopWidth: 2,
    borderTopColor: 'rgba(31, 22, 41, 0.1)',
  },
});

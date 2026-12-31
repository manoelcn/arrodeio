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
import { TactilePressable } from '../components/TactilePressable';
import { RoleDistributionCard } from '../components/setup/RoleDistributionCard';
import { ScoreboardCard } from '../components/setup/ScoreboardCard';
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
import type { RoleCounts, ScoreboardEntry } from '../game/types';
import { theme } from '../theme/theme';

interface SessionSetupScreenProps {
  readonly initialNames: readonly string[];
  readonly initialRoleCounts?: RoleCounts | null;
  readonly initialAllowAluadoFirstRoundStart?: boolean;
  readonly scoreboard?: readonly ScoreboardEntry[];
  readonly onBackToHome?: (
    draftNames: string[],
    draftRoleCounts: RoleCounts,
    allowAluadoFirstRoundStart: boolean,
  ) => void;
  readonly onStartMatch: (
    playerNames: string[],
    roleCounts: RoleCounts,
    allowAluadoFirstRoundStart: boolean,
  ) => void;
}

export function SessionSetupScreen({
  initialNames,
  initialRoleCounts = null,
  initialAllowAluadoFirstRoundStart = false,
  scoreboard = [],
  onBackToHome,
  onStartMatch,
}: SessionSetupScreenProps) {
  const hasUserEditedRef = useRef(initialRoleCounts !== null);
  const hasToggledAllowAluadoRef = useRef(false);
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
  const [allowAluadoFirstRoundStart, setAllowAluadoFirstRoundStart] = useState(
    initialAllowAluadoFirstRoundStart,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (hasToggledAllowAluadoRef.current) {
      return;
    }
    setAllowAluadoFirstRoundStart(initialAllowAluadoFirstRoundStart);
  }, [initialAllowAluadoFirstRoundStart]);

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

  const handleToggleAllowAluadoFirstRoundStart = () => {
    hasToggledAllowAluadoRef.current = true;
    setAllowAluadoFirstRoundStart((current) => !current);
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
    onStartMatch(
      validation.normalizedNames,
      roleCounts,
      allowAluadoFirstRoundStart,
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        {onBackToHome ? (
          <TactilePressable
            onPress={() =>
              onBackToHome(names, roleCounts, allowAluadoFirstRoundStart)
            }
            accessibilityRole="button"
            style={styles.backButton}
            pressedStyle={styles.backButtonPressed}
            pressTranslateY={1.5}
            pressScale={0.95}
          >
            <Text style={styles.backText}>← Início</Text>
          </TactilePressable>
        ) : (
          <View style={styles.topBarSpacer} />
        )}

        <Text style={styles.topBarTitle}>NOVA SESSÃO</Text>

        <Text
          style={styles.playerCounter}
          accessibilityLabel={`${names.length} de ${MAX_PLAYERS} jogadores`}
        >
          {names.length}/{MAX_PLAYERS}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <ScoreboardCard scoreboard={scoreboard} />

        {/* Jogadores */}
        <View style={styles.playersSection}>
          <Text style={styles.sectionLabel}>JOGADORES</Text>

          <View style={styles.addRow}>
            <TextInput
              style={styles.input}
              value={newPlayerName}
              onChangeText={(value) => {
                setNewPlayerName(value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="Nome do jogador..."
              placeholderTextColor="rgba(31, 22, 41, 0.45)"
              accessibilityLabel="Nome do jogador"
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={handleAddPlayer}
            />
            <TactilePressable
              style={[
                styles.addButton,
                names.length >= MAX_PLAYERS && styles.buttonDisabled,
              ]}
              pressedStyle={styles.addButtonPressed}
              pressTranslateY={2}
              pressScale={0.93}
              onPress={handleAddPlayer}
              disabled={names.length >= MAX_PLAYERS}
              accessibilityRole="button"
              accessibilityLabel="Adicionar jogador"
            >
              <Text style={styles.addButtonText}>+</Text>
            </TactilePressable>
          </View>

          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : null}

          {names.length > 0 ? (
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
          ) : null}
        </View>

        <RoleDistributionCard
          playerCount={effectiveCount}
          roleCounts={roleCounts}
          civilCount={civilCount}
          roleValidation={roleValidation}
          allowAluadoFirstRoundStart={allowAluadoFirstRoundStart}
          onAdjustRole={handleAdjustRole}
          onToggleAllowAluadoFirstRoundStart={
            handleToggleAllowAluadoFirstRoundStart
          }
        />
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          label="Começar Partida!"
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
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(31, 22, 41, 0.15)',
  },
  backButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
  },
  backButtonPressed: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  backText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 12,
    color: theme.colors.ink,
  },
  topBarSpacer: {
    width: 68,
  },
  topBarTitle: {
    fontFamily: theme.fonts.pixel,
    fontSize: 13,
    color: theme.colors.ink,
    letterSpacing: 0.4,
  },
  playerCounter: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 12,
    color: theme.colors.primary,
    minWidth: 36,
    textAlign: 'right',
  },
  container: {
    flexGrow: 1,
    padding: 16,
    gap: 18,
  },
  playersSection: {
    gap: 8,
  },
  sectionLabel: {
    fontFamily: theme.fonts.pixel,
    fontSize: 10.5,
    color: 'rgba(31, 22, 41, 0.7)',
    letterSpacing: 0.3,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    minHeight: 44,
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.ink,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  addButton: {
    minWidth: 46,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: theme.colors.sol,
    borderWidth: 2.5,
    borderBottomWidth: 5,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonPressed: {
    backgroundColor: theme.colors.solPressed,
    borderBottomWidth: 2.5,
    transform: [{ translateY: 2.5 }],
  },
  addButtonText: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 18,
    lineHeight: 20,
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
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
  },
  playerChipName: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.ink,
  },
  playerChipRemove: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 15,
    lineHeight: 17,
    color: theme.colors.danger,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
    borderTopWidth: 2,
    borderTopColor: 'rgba(31, 22, 41, 0.15)',
  },
});

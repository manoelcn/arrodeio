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

function formatAvailableCount(count: number): string {
  return count === 1 ? '1 disponível' : `${count} disponíveis`;
}

interface RoleStepperRowProps {
  readonly label: string;
  readonly hint: string;
  readonly value: number;
  readonly canIncrement: boolean;
  readonly onDecrement: () => void;
  readonly onIncrement: () => void;
}

function RoleStepperRow({
  label,
  hint,
  value,
  canIncrement,
  onDecrement,
  onIncrement,
}: RoleStepperRowProps) {
  const canDecrement = value > 0;
  return (
    <View style={styles.roleRow}>
      <View>
        <Text style={styles.roleName}>{label}</Text>
        <Text style={styles.roleHint}>{hint}</Text>
      </View>
      <View style={styles.stepper}>
        <Pressable
          style={({ pressed }) => [
            styles.stepperButton,
            !canDecrement && styles.buttonDisabled,
            pressed && canDecrement && styles.buttonPressed,
          ]}
          onPress={onDecrement}
          disabled={!canDecrement}
          accessibilityRole="button"
          accessibilityLabel={`Diminuir ${label}`}
        >
          <Text style={styles.stepperButtonText}>−</Text>
        </Pressable>
        <Text
          style={styles.stepperValue}
          accessibilityLabel={`Quantidade de ${label}: ${value}`}
        >
          {value}
        </Text>
        <Pressable
          style={({ pressed }) => [
            styles.stepperButton,
            !canIncrement && styles.buttonDisabled,
            pressed && canIncrement && styles.buttonPressed,
          ]}
          onPress={onIncrement}
          disabled={!canIncrement}
          accessibilityRole="button"
          accessibilityLabel={`Aumentar ${label}`}
        >
          <Text style={styles.stepperButtonText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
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
    return { gaiatos: suggested.gaiatos, aluados: suggested.aluados };
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (hasUserEditedRef.current || initialNames.length < MIN_PLAYERS) {
      return;
    }
    setNames([...initialNames]);
    const suggested = suggestedRoleDistribution(initialNames.length);
    setRoleCounts({ gaiatos: suggested.gaiatos, aluados: suggested.aluados });
  }, [initialNames]);

  const civilCount = names.length - roleCounts.gaiatos - roleCounts.aluados;
  const roleValidation = validateRoleDistribution(names.length, roleCounts);

  const syncSuggestedRoles = (nextPlayerCount: number) => {
    const suggested = suggestedRoleDistribution(nextPlayerCount);
    setRoleCounts({ gaiatos: suggested.gaiatos, aluados: suggested.aluados });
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

  const handleAdjustRole = (role: 'gaiatos' | 'aluados', delta: -1 | 1) => {
    hasUserEditedRef.current = true;
    setRoleCounts((current) => {
      const otherRole = role === 'gaiatos' ? 'aluados' : 'gaiatos';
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
          <Pressable
            style={({ pressed }) => [
              styles.howToPlayButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={onOpenHowToPlay}
            accessibilityRole="button"
          >
            <Text style={styles.howToPlayButtonText}>Como jogar</Text>
          </Pressable>
        </View>
        <Text style={styles.subtitle}>
          Configure os jogadores da sessão ({MIN_PLAYERS} a {MAX_PLAYERS})
        </Text>
      </View>

      {scoreboard.length > 0 ? (
        <View style={styles.scoreboardCard}>
          <Text style={styles.scoreboardTitle}>Placar da sessão em andamento</Text>
          {scoreboard.map((entry, index) => (
            <View key={entry.name} style={styles.scoreboardRow}>
              <Text style={styles.scoreboardName}>
                {index + 1}º {entry.name}
              </Text>
              <Text style={styles.scoreboardPoints}>{entry.points} pts</Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.rolesCard}>
        <Text style={styles.rolesTitle}>
          Papéis da partida ({names.length} jogadores)
        </Text>

        <View style={styles.roleRow}>
          <View>
            <Text style={styles.roleName}>Civis</Text>
            <Text style={styles.roleHint}>Calculado automaticamente</Text>
          </View>
          <Text
            style={styles.civilCountValue}
            accessibilityLabel={`Quantidade de Civis: ${civilCount}`}
          >
            {civilCount}
          </Text>
        </View>

        <RoleStepperRow
          label="Gaiatos"
          hint="Palavra parecida"
          value={roleCounts.gaiatos}
          canIncrement={civilCount > 0}
          onDecrement={() => handleAdjustRole('gaiatos', -1)}
          onIncrement={() => handleAdjustRole('gaiatos', 1)}
        />

        <RoleStepperRow
          label="Aluados"
          hint="Sem palavra"
          value={roleCounts.aluados}
          canIncrement={civilCount > 0}
          onDecrement={() => handleAdjustRole('aluados', -1)}
          onIncrement={() => handleAdjustRole('aluados', 1)}
        />

        {!roleValidation.valid ? (
          <View style={styles.roleErrorBox} accessibilityRole="alert">
            <Text style={styles.errorText}>
              {ROLE_DISTRIBUTION_ERROR_TEXT[roleValidation.error]}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.deckCard}>
        <View style={styles.deckHeaderRow}>
          <Text style={styles.deckTitle}>Pares de Palavras</Text>
          <Pressable
            style={({ pressed }) => [
              styles.manageWordsButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => onOpenWordPairs(names, roleCounts)}
            accessibilityRole="button"
          >
            <Text style={styles.manageWordsButtonText}>Gerenciar palavras</Text>
          </Pressable>
        </View>

        <View style={styles.deckOptionsRow}>
          <Pressable
            style={({ pressed }) => [
              styles.deckOption,
              deckFilter === 'all' && styles.deckOptionSelected,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => onChangeDeckFilter('all')}
            accessibilityRole="radio"
            accessibilityState={{ selected: deckFilter === 'all' }}
          >
            <Text
              style={[
                styles.deckOptionTitle,
                deckFilter === 'all' && styles.deckOptionTitleSelected,
              ]}
            >
              Todos os pares
            </Text>
            <Text style={styles.deckOptionCount}>
              {formatAvailableCount(defaultPairsCount + customPairsCount)}
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.deckOption,
              deckFilter === 'custom' && styles.deckOptionSelected,
              customPairsCount === 0 && styles.buttonDisabled,
              pressed && customPairsCount > 0 && styles.buttonPressed,
            ]}
            onPress={() => onChangeDeckFilter('custom')}
            disabled={customPairsCount === 0}
            accessibilityRole="radio"
            accessibilityState={{
              selected: deckFilter === 'custom',
              disabled: customPairsCount === 0,
            }}
          >
            <Text
              style={[
                styles.deckOptionTitle,
                deckFilter === 'custom' && styles.deckOptionTitleSelected,
              ]}
            >
              Só Meus Pares
            </Text>
            <Text style={styles.deckOptionCount}>
              {formatAvailableCount(customPairsCount)}
            </Text>
          </Pressable>
        </View>

        {customPairsCount === 0 ? (
          <Text style={styles.deckEmptyNotice}>
            Cadastre pelo menos 1 par em Meus Pares para jogar só com seus pares.
          </Text>
        ) : null}
      </View>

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

      <Pressable
        style={({ pressed }) => [
          styles.secondaryButton,
          names.length >= MAX_PLAYERS && styles.buttonDisabled,
          pressed && names.length < MAX_PLAYERS && styles.buttonPressed,
        ]}
        onPress={handleAddPlayer}
        disabled={names.length >= MAX_PLAYERS}
        accessibilityRole="button"
      >
        <Text style={styles.secondaryButtonText}>+ Adicionar jogador</Text>
      </Pressable>

      {errorMessage ? (
        <View style={styles.errorBox} accessibilityRole="alert">
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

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
  howToPlayButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  howToPlayButtonText: {
    fontSize: theme.fontSize.caption,
    fontWeight: '700',
    color: theme.colors.primary,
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
  scoreboardCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  scoreboardTitle: {
    fontSize: theme.fontSize.body,
    fontWeight: '800',
    color: theme.colors.text,
  },
  scoreboardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: theme.colors.surfaceMuted,
  },
  scoreboardName: {
    fontSize: theme.fontSize.body,
    fontWeight: '600',
    color: theme.colors.text,
  },
  scoreboardPoints: {
    fontSize: theme.fontSize.body,
    fontWeight: '800',
    color: theme.colors.primary,
  },
  rolesCard: {
    backgroundColor: theme.colors.accentBg,
    borderColor: theme.colors.accentBorder,
    borderWidth: 1.5,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  rolesTitle: {
    fontSize: theme.fontSize.body,
    fontWeight: '800',
    color: theme.colors.text,
  },
  roleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: theme.colors.accentBorder,
  },
  roleName: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.text,
  },
  roleHint: {
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
  },
  civilCountValue: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.civilBadgeText,
    minWidth: 44,
    textAlign: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperButtonText: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.text,
  },
  stepperValue: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.text,
    minWidth: 28,
    textAlign: 'center',
  },
  roleErrorBox: {
    backgroundColor: theme.colors.dangerBg,
    borderColor: theme.colors.danger,
    borderWidth: 1,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
  },
  deckCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  deckHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  deckTitle: {
    fontSize: theme.fontSize.body,
    fontWeight: '800',
    color: theme.colors.text,
  },
  manageWordsButton: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.accentBg,
  },
  manageWordsButtonText: {
    fontSize: theme.fontSize.caption,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  deckOptionsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  deckOption: {
    flex: 1,
    padding: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    gap: 2,
  },
  deckOptionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.accentBg,
  },
  deckOptionTitle: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.text,
  },
  deckOptionTitleSelected: {
    color: theme.colors.primary,
  },
  deckOptionCount: {
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
  },
  deckEmptyNotice: {
    fontSize: theme.fontSize.caption,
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
  secondaryButton: {
    minHeight: 52,
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  secondaryButtonText: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  errorBox: {
    backgroundColor: theme.colors.dangerBg,
    borderColor: theme.colors.danger,
    borderWidth: 1,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
  },
  errorText: {
    fontSize: theme.fontSize.body,
    fontWeight: '600',
    color: theme.colors.danger,
  },
});

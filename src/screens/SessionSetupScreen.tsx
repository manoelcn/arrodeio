import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  defaultGaiatoCount,
  MAX_PLAYERS,
  MIN_PLAYERS,
  validatePlayerNames,
} from '../game/engine';
import { PLAYER_VALIDATION_ERROR_TEXT } from '../game/labels';
import { theme } from '../theme/theme';

interface SessionSetupScreenProps {
  readonly initialNames: readonly string[];
  readonly onStartMatch: (playerNames: string[]) => void;
}

export function SessionSetupScreen({
  initialNames,
  onStartMatch,
}: SessionSetupScreenProps) {
  const [names, setNames] = useState<string[]>(() =>
    initialNames.length >= MIN_PLAYERS
      ? [...initialNames]
      : ['', '', ''],
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const gaiatoCount = defaultGaiatoCount(names.length);
  const civilCount = names.length - gaiatoCount;

  const handleChangeName = (index: number, value: string) => {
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
    setNames((current) => [...current, '']);
    setErrorMessage(null);
  };

  const handleRemovePlayer = (index: number) => {
    if (names.length <= MIN_PLAYERS) {
      return;
    }
    setNames((current) => current.filter((_, i) => i !== index));
    setErrorMessage(null);
  };

  const handleStart = () => {
    const validation = validatePlayerNames(names);
    if (!validation.valid) {
      setErrorMessage(PLAYER_VALIDATION_ERROR_TEXT[validation.error]);
      return;
    }
    setErrorMessage(null);
    onStartMatch(validation.normalizedNames);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.title}>Arrodeio</Text>
        <Text style={styles.subtitle}>
          Configure os jogadores da sessão ({MIN_PLAYERS} a {MAX_PLAYERS})
        </Text>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryText}>
          {names.length} jogadores: {civilCount} Civis e {gaiatoCount}{' '}
          {gaiatoCount === 1 ? 'Gaiato' : 'Gaiatos'}
        </Text>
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

      <Pressable
        style={({ pressed }) => [
          styles.primaryButton,
          pressed && styles.primaryButtonPressed,
        ]}
        onPress={handleStart}
        accessibilityRole="button"
      >
        <Text style={styles.primaryButtonText}>Iniciar partida</Text>
      </Pressable>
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
  title: {
    fontSize: theme.fontSize.hero,
    fontWeight: '800',
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
  },
  summaryCard: {
    backgroundColor: theme.colors.accentBg,
    borderColor: theme.colors.accentBorder,
    borderWidth: 1,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
  },
  summaryText: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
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
  primaryButton: {
    minHeight: 58,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.xs,
  },
  primaryButtonPressed: {
    backgroundColor: theme.colors.primaryPressed,
  },
  primaryButtonText: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.primaryText,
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

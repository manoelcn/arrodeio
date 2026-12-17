import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import type { AluadoGuessReason, MatchPlayer } from '../game/types';
import { theme } from '../theme/theme';

interface AluadoGuessScreenProps {
  readonly player: MatchPlayer;
  readonly reason: AluadoGuessReason;
  readonly onSubmitGuess: (guess: string) => void;
}

export function AluadoGuessScreen({
  player,
  reason,
  onSubmitGuess,
}: AluadoGuessScreenProps) {
  const [guess, setGuess] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleConfirm = () => {
    if (guess.trim().length === 0) {
      setErrorMessage('Digite uma palavra antes de confirmar o palpite.');
      return;
    }
    setErrorMessage(null);
    onSubmitGuess(guess);
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {reason === 'final_duel' ? 'Duelo final' : 'Aluado eliminado'}
          </Text>
        </View>

        <Text style={styles.title}>Palpite do Aluado</Text>

        <View style={styles.card}>
          <Text style={styles.playerName}>{player.name}</Text>
          <Text style={styles.description}>
            {reason === 'final_duel'
              ? 'Restaram apenas 1 Gaiato e 1 Aluado! Se você acertar a palavra dos Civis, os Aluados vencem. Se errar, os Gaiatos vencem.'
              : 'Você foi eliminado e era o Aluado! Tente adivinhar a palavra dos Civis para virar a partida agora.'}
          </Text>

          <TextInput
            style={styles.input}
            value={guess}
            onChangeText={(value) => {
              setGuess(value);
              if (errorMessage) {
                setErrorMessage(null);
              }
            }}
            placeholder="Digite a palavra dos Civis"
            placeholderTextColor={theme.colors.textSecondary}
            accessibilityLabel="Palpite do Aluado"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={handleConfirm}
          />

          <Text style={styles.hint}>
            Maiúsculas, acentos, pontuação e espaços extras são ignorados, mas a
            grafia da palavra precisa estar exata.
          </Text>
        </View>

        {errorMessage ? (
          <View style={styles.errorBox} accessibilityRole="alert">
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <PrimaryButton label="Confirmar palpite" onPress={handleConfirm} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flexGrow: 1,
    padding: theme.spacing.lg,
    justifyContent: 'center',
    gap: theme.spacing.md,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.aluadoBadgeBg,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.pill,
  },
  badgeText: {
    fontSize: theme.fontSize.caption,
    fontWeight: '800',
    color: theme.colors.aluadoBadgeText,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: theme.fontSize.title,
    fontWeight: '900',
    color: theme.colors.text,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  playerName: {
    fontSize: theme.fontSize.hero,
    fontWeight: '800',
    color: theme.colors.aluadoBadgeText,
  },
  description: {
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
    lineHeight: 25,
  },
  input: {
    minHeight: 56,
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderWidth: 1.5,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    fontSize: theme.fontSize.subtitle,
    fontWeight: '700',
    color: theme.colors.text,
  },
  hint: {
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
    lineHeight: 20,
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

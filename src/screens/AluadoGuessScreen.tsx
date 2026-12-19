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
import { ErrorBanner } from '../components/ErrorBanner';
import { PixelSprite } from '../components/PixelSprite';
import { PrimaryButton } from '../components/PrimaryButton';
import { normalizeWord } from '../game/normalizeWord';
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
    if (normalizeWord(guess).length === 0) {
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
          <View style={styles.spriteFrame}>
            <PixelSprite name="aluado" size={80} />
          </View>

          <Text style={styles.playerName}>{player.name}</Text>
          <Text style={styles.description}>
            {reason === 'final_duel'
              ? 'Restaram apenas 1 Desenrolado e 1 Aluado! Se você acertar a palavra dos Civis, os Aluados vencem. Se errar, os Desenrolados vencem.'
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

        {errorMessage ? <ErrorBanner message={errorMessage} /> : null}

        <PrimaryButton
          label="Confirmar palpite"
          tone="aluado"
          onPress={handleConfirm}
        />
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
    backgroundColor: theme.colors.aluado,
    ...theme.cardFrameSm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.sm,
  },
  badgeText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.micro,
    color: theme.colors.primaryText,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  title: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.title,
    color: theme.colors.ink,
  },
  card: {
    backgroundColor: theme.colors.surface,
    ...theme.cardFrame,
    borderColor: theme.colors.aluado,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  spriteFrame: {
    alignSelf: 'center',
    width: 96,
    height: 96,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.night,
    borderWidth: 2.5,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playerName: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.hero,
    color: theme.colors.aluado,
    textAlign: 'center',
  },
  description: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
    lineHeight: 24,
    textAlign: 'center',
  },
  input: {
    minHeight: 56,
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.ink,
    borderWidth: 2.5,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  hint: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    textAlign: 'center',
  },
});

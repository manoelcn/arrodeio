import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PixelSprite } from '../components/PixelSprite';
import { PrimaryButton } from '../components/PrimaryButton';
import { normalizeWord } from '../game/normalizeWord';
import type { AluadoGuessReason, MatchPlayer } from '../game/types';
import { theme } from '../theme/theme';

interface AluadoGuessScreenProps {
  readonly player: MatchPlayer;
  readonly reason: AluadoGuessReason;
  readonly onSubmitGuess: (guess: string) => void;
  readonly onOpenHowToPlay: () => void;
  readonly onAbandonMatch: () => void;
}

export function AluadoGuessScreen({
  player,
  reason,
  onSubmitGuess,
  onOpenHowToPlay,
  onAbandonMatch,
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
        <View style={styles.topRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>PALPITE DO ALUADO</Text>
          </View>

          <View style={styles.topActions}>
            <Pressable
              onPress={onOpenHowToPlay}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.howToButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.howToText}>Como jogar</Text>
            </Pressable>
            <Pressable
              onPress={onAbandonMatch}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.exitButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.exitText}>Sair</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.spriteWrap}>
            <PixelSprite name="aluado" size={80} />
          </View>

          <Text style={styles.cardTitle}>
            {reason === 'final_duel'
              ? 'Duelo Final: 1 Desenrolado × 1 Aluado!'
              : 'Última chance do Aluado!'}
          </Text>

          <View style={styles.playerPill}>
            <Text style={styles.playerName}>{player.name}</Text>
          </View>

          <Text style={styles.description}>
            Qual é a palavra secreta dos <Text style={styles.bold}>Civis</Text>?
            (Acentos e maiúsculas são ignorados, mas a grafia precisa ser
            exata.)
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
            placeholder="Digite a palavra (ex: cuscuz)"
            placeholderTextColor={theme.colors.textSecondary}
            accessibilityLabel="Palpite do Aluado"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={handleConfirm}
          />

          {errorMessage ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}
        </View>

        <PrimaryButton
          label="Confirmar Palpite"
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
    padding: theme.spacing.md,
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  badge: {
    backgroundColor: theme.colors.aluado,
    borderWidth: 1.5,
    borderColor: theme.colors.ink,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  badgeText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 10,
    color: theme.colors.primaryText,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  howToButton: {
    backgroundColor: theme.colors.sol,
    borderWidth: 1.5,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  howToText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    color: theme.colors.ink,
  },
  exitButton: {
    backgroundColor: theme.colors.background,
    borderWidth: 1.5,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  exitText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    color: theme.colors.danger,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 3,
    borderColor: theme.colors.aluado,
    borderRightWidth: 6,
    borderBottomWidth: 6,
    borderRadius: theme.radius.lg,
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  spriteWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 21,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  playerPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: theme.colors.aluadoSoft,
    borderWidth: 1.5,
    borderColor: theme.colors.aluado,
  },
  playerName: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 15,
    color: theme.colors.aluado,
  },
  description: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    textAlign: 'center',
  },
  bold: {
    fontFamily: theme.fonts.sansExtraBold,
    color: theme.colors.ink,
  },
  input: {
    width: '100%',
    minHeight: 50,
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.ink,
    borderWidth: 2,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 14,
    fontFamily: theme.fonts.displayBold,
    fontSize: 17,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  errorBox: {
    width: '100%',
    padding: 10,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.dangerBg,
    borderWidth: 1.5,
    borderColor: theme.colors.danger,
  },
  errorText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 12,
    color: theme.colors.danger,
    textAlign: 'center',
  },
});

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
import { CordelCard } from '../components/CordelCard';
import { PixelSprite } from '../components/PixelSprite';
import { PrimaryButton } from '../components/PrimaryButton';
import { normalizeWord } from '../game/normalizeWord';
import type { AluadoGuessReason, MatchPlayer } from '../game/types';
import { theme } from '../theme/theme';

interface AluadoGuessScreenProps {
  readonly player: MatchPlayer;
  readonly reason: AluadoGuessReason;
  readonly missedGuess?: boolean;
  readonly onSubmitGuess: (guess: string) => void;
  readonly onContinueAfterMiss?: () => void;
  readonly onOpenHowToPlay: () => void;
  readonly onAbandonMatch: () => void;
}

export function AluadoGuessScreen({
  player,
  reason,
  missedGuess = false,
  onSubmitGuess,
  onContinueAfterMiss,
  onOpenHowToPlay,
  onAbandonMatch,
}: AluadoGuessScreenProps) {
  const [guess, setGuess] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleConfirm = () => {
    if (missedGuess) {
      return;
    }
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
      <View style={styles.topBar}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {reason === 'final_duel' ? 'DUELO FINAL 1×1' : 'PALPITE DO ALUADO'}
          </Text>
        </View>

        <View style={styles.topActions}>
          <Pressable
            onPress={onOpenHowToPlay}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.topActionButton,
              styles.helpButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={[styles.topActionText, styles.helpText]}>❓ Ajuda</Text>
          </Pressable>
          <Pressable
            onPress={onAbandonMatch}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.topActionButton,
              styles.exitButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={[styles.topActionText, styles.exitText]}>Sair</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.cardArea}>
          <CordelCard
            size="md"
            backgroundColor={theme.colors.night}
            contentStyle={styles.cardContent}
          >
            <View style={styles.spriteWrap}>
              <PixelSprite name="aluado" size={84} animate="bob" />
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
              Qual é a palavra secreta dos{' '}
              <Text style={styles.highlight}>Civis</Text>? (Acentos e maiúsculas
              são ignorados, mas a grafia precisa ser exata.)
            </Text>

            <TextInput
              style={[styles.input, missedGuess && styles.inputLocked]}
              value={guess}
              onChangeText={(value) => {
                setGuess(value);
                if (errorMessage) {
                  setErrorMessage(null);
                }
              }}
              editable={!missedGuess}
              placeholder="Digite a palavra (ex: cuscuz)"
              placeholderTextColor={theme.colors.textSecondary}
              accessibilityLabel="Palpite do Aluado"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleConfirm}
            />

            {missedGuess ? (
              <View style={styles.missedBox}>
                <Text style={styles.missedText}>
                  Errou! A palavra dos Civis continua em segredo.
                </Text>
              </View>
            ) : errorMessage ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}
          </CordelCard>
        </View>

        {missedGuess ? (
          <PrimaryButton
            label="Seguir para próxima rodada"
            tone="barro"
            onPress={() => onContinueAfterMiss?.()}
          />
        ) : (
          <PrimaryButton
            label="Confirmar Palpite"
            tone="aluado"
            onPress={handleConfirm}
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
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
    gap: theme.spacing.sm,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(31, 22, 41, 0.15)',
  },
  badge: {
    backgroundColor: theme.colors.aluado,
    borderWidth: 2,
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
  topActionButton: {
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  topActionText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
  },
  helpButton: {
    backgroundColor: theme.colors.sol,
  },
  helpText: {
    color: theme.colors.ink,
  },
  exitButton: {
    backgroundColor: theme.colors.surface,
  },
  exitText: {
    color: theme.colors.danger,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  container: {
    flexGrow: 1,
    padding: theme.spacing.md,
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  cardArea: {
    flex: 1,
    justifyContent: 'center',
  },
  cardContent: {
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  spriteWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 6,
  },
  cardTitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 22,
    color: theme.colors.sol,
    textAlign: 'center',
  },
  playerPill: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: theme.colors.nightCard,
    borderWidth: 1.5,
    borderColor: theme.colors.aluado,
  },
  playerName: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 15,
    color: theme.colors.primaryText,
  },
  description: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.86)',
    lineHeight: 20,
    textAlign: 'center',
  },
  highlight: {
    fontFamily: theme.fonts.sansExtraBold,
    color: theme.colors.sol,
  },
  input: {
    width: '100%',
    minHeight: 52,
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.sol,
    borderWidth: 2.5,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 14,
    fontFamily: theme.fonts.displayBold,
    fontSize: 17,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  inputLocked: {
    opacity: 0.72,
  },
  missedBox: {
    width: '100%',
    padding: 12,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.nightCard,
    borderWidth: 2,
    borderColor: theme.colors.danger,
  },
  missedText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.sol,
    textAlign: 'center',
    lineHeight: 19,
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

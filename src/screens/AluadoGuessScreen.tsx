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
import { CordelCard } from '../components/CordelCard';
import { MatchTopBar } from '../components/MatchTopBar';
import { PixelSprite } from '../components/PixelSprite';
import { PrimaryButton } from '../components/PrimaryButton';
import { normalizeWord } from '../game/normalizeWord';
import type { AluadoGuessReason, MatchPlayer } from '../game/types';
import { theme } from '../theme/theme';

type AluadoGuessModeProps =
  | {
      readonly missedGuess?: false;
      readonly onSubmitGuess: (guess: string) => void;
      readonly onContinueAfterMiss?: never;
    }
  | {
      readonly missedGuess: true;
      readonly onSubmitGuess?: never;
      readonly onContinueAfterMiss: () => void;
    };

type AluadoGuessScreenProps = AluadoGuessModeProps & {
  readonly player: MatchPlayer;
  readonly reason: AluadoGuessReason;
  readonly onOpenHowToPlay: () => void;
  readonly onAbandonMatch: () => void;
};

export function AluadoGuessScreen(props: AluadoGuessScreenProps) {
  const { player, reason, onOpenHowToPlay, onAbandonMatch } = props;
  const missedGuess = props.missedGuess === true;
  const [guess, setGuess] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleConfirm = () => {
    if (props.missedGuess) {
      return;
    }
    if (normalizeWord(guess).length === 0) {
      setErrorMessage('Digite uma palavra antes de confirmar o palpite.');
      return;
    }
    setErrorMessage(null);
    props.onSubmitGuess(guess);
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <MatchTopBar
        badgeLabel={
          reason === 'final_duel' ? 'DUELO FINAL 1×1' : 'PALPITE DO ALUADO'
        }
        badgeBackgroundColor={theme.colors.aluado}
        badgeTextColor={theme.colors.primaryText}
        onOpenHowToPlay={onOpenHowToPlay}
        onAbandonMatch={onAbandonMatch}
      />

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

        {props.missedGuess ? (
          <PrimaryButton
            label="Seguir para próxima rodada"
            tone="barro"
            onPress={props.onContinueAfterMiss}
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

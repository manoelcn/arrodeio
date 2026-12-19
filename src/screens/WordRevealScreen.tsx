import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PixelSprite } from '../components/PixelSprite';
import { PrimaryButton } from '../components/PrimaryButton';
import type { MatchPlayer } from '../game/types';
import { theme } from '../theme/theme';

interface WordRevealScreenProps {
  readonly player: MatchPlayer;
  readonly playerNumber: number;
  readonly totalPlayers: number;
  readonly isWordVisible: boolean;
  readonly onRevealWord: () => void;
  readonly onHideAndAdvance: () => void;
  readonly onOpenHowToPlay: () => void;
  readonly onAbandonMatch: () => void;
}

export function WordRevealScreen({
  player,
  playerNumber,
  totalPlayers,
  isWordVisible,
  onRevealWord,
  onHideAndAdvance,
  onOpenHowToPlay,
  onAbandonMatch,
}: WordRevealScreenProps) {
  const isLastPlayer = playerNumber === totalPlayers;
  const isAluadoVisible = isWordVisible && player.role === 'aluado';

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.progressBadge}>
          <Text style={styles.progressText}>
            JOGADOR {playerNumber}/{totalPlayers}
          </Text>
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

      <View style={[styles.card, isAluadoVisible && styles.aluadoCard]}>
        {!isWordVisible ? (
          <>
            <View style={styles.passIconBox}>
              <Text style={styles.passIconEmoji}>🤝</Text>
            </View>
            <View style={styles.passNameBlock}>
              <Text style={styles.instructionLabel}>PASSE O CELULAR PARA</Text>
              <Text style={styles.playerName}>{player.name}</Text>
            </View>
            <Text style={styles.helperText}>
              Só <Text style={styles.helperBold}>{player.name}</Text> pode olhar
              a tela agora. Quando estiver pronto, toque abaixo.
            </Text>
          </>
        ) : player.role === 'aluado' ? (
          <>
            <View style={styles.aluadoBadge}>
              <Text style={styles.aluadoBadgeText}>VOCÊ É O ALUADO!</Text>
            </View>
            <View style={styles.spriteWrap}>
              <PixelSprite name="aluado" size={96} />
            </View>
            <View style={styles.aluadoInfoBox}>
              <Text style={styles.aluadoSubtitle}>Sem palavra secreta</Text>
              <Text style={styles.aluadoHelper}>
                Escute bem as dicas da roda, disfarce e tente descobrir a
                palavra dos Civis!
              </Text>
            </View>
          </>
        ) : (
          <>
            <View style={styles.secretTag}>
              <Text style={styles.secretTagText}>SUA PALAVRA SECRETA</Text>
            </View>
            <View style={styles.spriteWrap}>
              <PixelSprite name="mystery" size={80} />
            </View>
            <View style={styles.wordBox}>
              <Text style={styles.secretWord}>{player.word}</Text>
            </View>
            <Text style={styles.helperText}>
              Memorize sua palavra! Você não sabe se é Civil ou Desenrolado —
              fique atento às dicas.
            </Text>
          </>
        )}
      </View>

      <PrimaryButton
        label={
          !isWordVisible
            ? 'Revelar minha carta'
            : isLastPlayer
              ? 'Esconder e começar Rodada 1 →'
              : 'Esconder e passar →'
        }
        tone={!isWordVisible ? 'barro' : 'sol'}
        onPress={!isWordVisible ? onRevealWord : onHideAndAdvance}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.md,
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  progressBadge: {
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  progressText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 11,
    color: theme.colors.ink,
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
    borderColor: theme.colors.ink,
    borderRightWidth: 6,
    borderBottomWidth: 6,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    alignItems: 'center',
    gap: 14,
  },
  aluadoCard: {
    borderColor: theme.colors.aluado,
  },
  passIconBox: {
    width: 68,
    height: 68,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.solSoft,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  passIconEmoji: {
    fontSize: 32,
  },
  passNameBlock: {
    alignItems: 'center',
    gap: 4,
  },
  instructionLabel: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 11,
    color: theme.colors.primary,
    textAlign: 'center',
  },
  playerName: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 32,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  secretTag: {
    backgroundColor: theme.colors.sol,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  secretTagText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 11,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  spriteWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  wordBox: {
    width: '100%',
    backgroundColor: theme.colors.background,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.md,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  secretWord: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 32,
    color: theme.colors.ink,
    textAlign: 'center',
    letterSpacing: 0.4,
  },
  aluadoBadge: {
    backgroundColor: theme.colors.aluado,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  aluadoBadgeText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 12,
    color: theme.colors.primaryText,
    textAlign: 'center',
  },
  aluadoInfoBox: {
    width: '100%',
    backgroundColor: theme.colors.aluadoSoft,
    borderWidth: 2,
    borderColor: 'rgba(124, 92, 255, 0.35)',
    borderRadius: theme.radius.md,
    padding: 12,
    gap: 4,
    alignItems: 'center',
  },
  aluadoSubtitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 18,
    color: theme.colors.aluado,
    textAlign: 'center',
  },
  aluadoHelper: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 13,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  helperText: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 13,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  helperBold: {
    fontFamily: theme.fonts.sansExtraBold,
    color: theme.colors.ink,
  },
});

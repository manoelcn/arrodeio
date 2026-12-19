import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PixelSprite } from '../components/PixelSprite';
import { PrimaryButton } from '../components/PrimaryButton';
import { RoleBadge } from '../components/RoleBadge';
import type { MatchPlayer } from '../game/types';
import { theme } from '../theme/theme';

interface WordRevealScreenProps {
  readonly player: MatchPlayer;
  readonly playerNumber: number;
  readonly totalPlayers: number;
  readonly isWordVisible: boolean;
  readonly onRevealWord: () => void;
  readonly onHideAndAdvance: () => void;
}

export function WordRevealScreen({
  player,
  playerNumber,
  totalPlayers,
  isWordVisible,
  onRevealWord,
  onHideAndAdvance,
}: WordRevealScreenProps) {
  const isLastPlayer = playerNumber === totalPlayers;
  const isAluadoVisible = isWordVisible && player.role === 'aluado';

  return (
    <View style={styles.container}>
      <View style={styles.progressBadge}>
        <Text style={styles.progress}>
          Entrega secreta • Jogador {playerNumber} de {totalPlayers}
        </Text>
      </View>

      <View style={[styles.card, isAluadoVisible && styles.aluadoCard]}>
        {!isWordVisible ? (
          <>
            <View style={styles.passIconBox}>
              <PixelSprite name="cactus" size={48} />
            </View>
            <Text style={styles.instructionLabel}>Passe o celular para</Text>
            <Text style={styles.playerName}>{player.name}</Text>
            <Text style={styles.helperText}>
              Garanta que ninguém mais esteja olhando para a tela antes de revelar.
            </Text>
          </>
        ) : player.role === 'aluado' ? (
          <>
            <View style={styles.aluadoBadgeWrap}>
              <RoleBadge role="aluado" />
            </View>
            <View style={styles.aluadoSpriteFrame}>
              <PixelSprite name="aluado" size={96} />
            </View>
            <Text style={styles.aluadoTitle}>Você é o Aluado!</Text>
            <View style={styles.aluadoInfoBox}>
              <Text style={styles.aluadoSubtitle}>
                Você não recebeu palavra.
              </Text>
              <Text style={styles.helperText}>
                Ouça as dicas dos outros jogadores para disfarçar e descobrir a
                palavra dos Civis. Esconda antes de passar o celular.
              </Text>
            </View>
          </>
        ) : (
          <>
            <View style={styles.secretTag}>
              <Text style={styles.secretTagText}>
                Sua palavra secreta, {player.name}:
              </Text>
            </View>
            <View style={styles.mysterySpriteFrame}>
              <PixelSprite name="mystery" size={80} />
            </View>
            <View style={styles.wordBox}>
              <Text style={styles.secretWord}>{player.word}</Text>
            </View>
            <Text style={styles.helperText}>
              Memorize a palavra e esconda antes de passar o celular. Não será possível consultá-la depois.
            </Text>
          </>
        )}
      </View>

      <PrimaryButton
        label={
          !isWordVisible
            ? 'Ver minha palavra'
            : isLastPlayer
              ? 'Esconder e começar partida'
              : 'Esconder e passar'
        }
        tone={!isWordVisible ? 'barro' : isAluadoVisible ? 'aluado' : 'sol'}
        onPress={!isWordVisible ? onRevealWord : onHideAndAdvance}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.lg,
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background,
  },
  progressBadge: {
    alignSelf: 'center',
    backgroundColor: theme.colors.surface,
    ...theme.cardFrameSm,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    marginTop: theme.spacing.xs,
  },
  progress: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.micro,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  card: {
    backgroundColor: theme.colors.surface,
    ...theme.cardFrame,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  aluadoCard: {
    borderColor: theme.colors.aluado,
  },
  passIconBox: {
    width: 72,
    height: 72,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.solSoft,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionLabel: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.micro,
    color: theme.colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  playerName: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.hero,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  secretTag: {
    backgroundColor: theme.colors.sol,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
  },
  secretTagText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: theme.fontSize.micro,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  mysterySpriteFrame: {
    width: 96,
    height: 96,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.background,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wordBox: {
    width: '100%',
    backgroundColor: theme.colors.background,
    borderWidth: 2.5,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
  },
  secretWord: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 36,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  aluadoBadgeWrap: {
    alignItems: 'center',
  },
  aluadoSpriteFrame: {
    width: 112,
    height: 112,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.night,
    borderWidth: 2.5,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  aluadoTitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: theme.fontSize.title,
    color: theme.colors.aluado,
    textAlign: 'center',
  },
  aluadoInfoBox: {
    width: '100%',
    backgroundColor: theme.colors.aluadoSoft,
    borderWidth: 2,
    borderColor: theme.colors.aluado,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
    alignItems: 'center',
  },
  aluadoSubtitle: {
    fontFamily: theme.fonts.displaySemiBold,
    fontSize: theme.fontSize.subtitle,
    color: theme.colors.aluado,
    textAlign: 'center',
  },
  helperText: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 23,
  },
});

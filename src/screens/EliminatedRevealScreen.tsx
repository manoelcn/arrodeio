import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CordelCard } from '../components/CordelCard';
import { PixelSprite } from '../components/PixelSprite';
import { PrimaryButton, type PrimaryButtonTone } from '../components/PrimaryButton';
import type { MatchPlayer, MatchState, Role } from '../game/types';
import { theme } from '../theme/theme';

interface EliminatedRevealScreenProps {
  readonly player: MatchPlayer;
  readonly nextMatch: MatchState;
  readonly onContinue: () => void;
}

const ROLE_PRESENTATION: Record<
  Role,
  {
    readonly badgeLabel: string;
    readonly badgeBg: string;
    readonly spriteBg: string;
    readonly message: string;
  }
> = {
  civil: {
    badgeLabel: 'ERA CIVIL',
    badgeBg: theme.colors.mandacaru,
    spriteBg: theme.colors.background,
    message: 'Vixe! A roda eliminou um Civil...',
  },
  desenrolado: {
    badgeLabel: 'ERA DESENROLADO',
    badgeBg: theme.colors.desenrolado,
    spriteBg: theme.colors.background,
    message: 'A casa caiu! Vocês pegaram um Desenrolado!',
  },
  aluado: {
    badgeLabel: 'ERA ALUADO',
    badgeBg: theme.colors.aluado,
    spriteBg: theme.colors.night,
    message: 'Pegaram o Aluado! Mas ele ainda tem direito a um palpite!',
  },
};

function getNextStepCta(nextMatch: MatchState): {
  readonly label: string;
  readonly tone: PrimaryButtonTone;
} {
  if (nextMatch.phase === 'finished') {
    return { label: 'Ver Resultado Final →', tone: 'barro' };
  }
  if (nextMatch.phase === 'aluado_guess') {
    if (nextMatch.pendingAluadoGuess.reason === 'final_duel') {
      return { label: 'Ir para o Duelo Final →', tone: 'aluado' };
    }
    return { label: 'Ir para o Palpite do Aluado →', tone: 'aluado' };
  }
  return { label: 'Continuar', tone: 'barro' };
}

export function EliminatedRevealScreen({
  player,
  nextMatch,
  onContinue,
}: EliminatedRevealScreenProps) {
  const presentation = ROLE_PRESENTATION[player.role];
  const cta = getNextStepCta(nextMatch);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.kicker}>ELIMINADO DA RODADA</Text>
        <Text style={styles.playerName}>{player.name}</Text>
      </View>

      <View style={styles.cardArea}>
        <CordelCard size="md" contentStyle={styles.cardContent}>
          <View
            style={[
              styles.roleBadge,
              { backgroundColor: presentation.badgeBg },
            ]}
          >
            <Text style={styles.roleBadgeText}>{presentation.badgeLabel}</Text>
          </View>

          <View
            style={[
              styles.spriteBox,
              { backgroundColor: presentation.spriteBg },
            ]}
          >
            <PixelSprite name={player.role} size={96} animate="bob" />
          </View>

          <Text style={styles.impactText}>{presentation.message}</Text>
        </CordelCard>
      </View>

      <PrimaryButton label={cta.label} tone={cta.tone} onPress={onContinue} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: theme.spacing.md,
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  header: {
    paddingTop: theme.spacing.sm,
    alignItems: 'center',
    gap: 4,
  },
  kicker: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 11,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  playerName: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 32,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  cardArea: {
    flex: 1,
    justifyContent: 'center',
  },
  cardContent: {
    padding: theme.spacing.lg,
    alignItems: 'center',
    gap: 18,
  },
  roleBadge: {
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  roleBadgeText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 12,
    color: theme.colors.primaryText,
    letterSpacing: 0.4,
  },
  spriteBox: {
    width: 128,
    height: 128,
    borderRadius: theme.radius.md,
    borderWidth: 2.5,
    borderColor: theme.colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  impactText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 15,
    color: theme.colors.ink,
    textAlign: 'center',
    lineHeight: 22,
  },
});

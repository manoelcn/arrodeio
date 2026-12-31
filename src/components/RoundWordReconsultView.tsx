import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { MatchPlayer } from '../game/types';
import { theme } from '../theme/theme';
import { CordelCard } from './CordelCard';
import { PlayerCardGrid } from './PlayerCardGrid';
import { PrimaryButton } from './PrimaryButton';
import { ScreenTransition } from './ScreenTransition';
import { SecretRevealCard } from './SecretRevealCard';

type ReconsultStep =
  | { readonly step: 'selecting' }
  | { readonly step: 'privacy'; readonly player: MatchPlayer }
  | { readonly step: 'revealed'; readonly player: MatchPlayer };

interface RoundWordReconsultViewProps {
  readonly alivePlayers: readonly MatchPlayer[];
  readonly onClose: () => void;
}

export function RoundWordReconsultView({
  alivePlayers,
  onClose,
}: RoundWordReconsultViewProps) {
  const [state, setState] = useState<ReconsultStep>({ step: 'selecting' });

  if (state.step === 'selecting') {
    return (
      <ScreenTransition key="reconsult-selecting" variant="fade">
        <View style={styles.body}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <CordelCard size="sm" contentStyle={styles.headerCard}>
              <Text style={styles.headerTag}>MODO CONSULTA</Text>
              <Text style={styles.headerTitle}>Quem vai rever a palavra?</Text>
              <Text style={styles.headerSubtitle}>
                Toque no seu nome para conferir sua palavra ou papel em segredo.
              </Text>
            </CordelCard>

            <PlayerCardGrid
              players={alivePlayers}
              hintText="Toque para consultar"
              hintColor={theme.colors.mandacaru}
              pressedBackgroundColor={theme.colors.solSoft}
              getAccessibilityLabel={(player) =>
                `Rever palavra de ${player.name}`
              }
              onSelectPlayer={(player) => setState({ step: 'privacy', player })}
            />
          </ScrollView>

          <View style={styles.footer}>
            <PrimaryButton
              label="Voltar para a rodada"
              tone="surface"
              size="sm"
              onPress={onClose}
            />
          </View>
        </View>
      </ScreenTransition>
    );
  }

  const isRevealed = state.step === 'revealed';

  return (
    <ScreenTransition key={`reconsult-player-${state.player.id}`} variant="forward">
      <View style={styles.revealBody}>
        <View style={styles.cardArea}>
          <SecretRevealCard
            player={state.player}
            isWordVisible={isRevealed}
            wordHelperText="Toque abaixo para esconder e voltar para a rodada."
          />
        </View>

        <View style={styles.revealActions}>
          {isRevealed ? (
            <PrimaryButton
              label="Esconder e voltar"
              tone="sol"
              onPress={onClose}
            />
          ) : (
            <>
              <PrimaryButton
                label="Ver minha palavra"
                tone="barro"
                onPress={() =>
                  setState({ step: 'revealed', player: state.player })
                }
              />
              <PrimaryButton
                label="Voltar"
                tone="surface"
                size="sm"
                onPress={() => setState({ step: 'selecting' })}
              />
            </>
          )}
        </View>
      </View>
    </ScreenTransition>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: theme.spacing.md,
    gap: 14,
  },
  headerCard: {
    padding: 14,
    gap: 4,
  },
  headerTag: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 10,
    color: theme.colors.mandacaru,
  },
  headerTitle: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 20,
    color: theme.colors.ink,
  },
  headerSubtitle: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 18,
  },
  footer: {
    padding: theme.spacing.md,
    paddingTop: theme.spacing.xs,
  },
  revealBody: {
    flex: 1,
    padding: theme.spacing.md,
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  cardArea: {
    flex: 1,
    justifyContent: 'center',
  },
  revealActions: {
    gap: theme.spacing.sm,
  },
});

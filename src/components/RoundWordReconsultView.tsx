import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { MatchPlayer } from '../game/types';
import { theme } from '../theme/theme';
import { CordelCard } from './CordelCard';
import { PrimaryButton } from './PrimaryButton';
import { SecretRevealCard } from './SecretRevealCard';

export type ReconsultStep =
  | { readonly step: 'selecting' }
  | { readonly step: 'privacy'; readonly player: MatchPlayer }
  | { readonly step: 'revealed'; readonly player: MatchPlayer };

interface RoundWordReconsultViewProps {
  readonly state: ReconsultStep;
  readonly alivePlayers: readonly MatchPlayer[];
  readonly onSelectPlayer: (player: MatchPlayer) => void;
  readonly onBackToSelection: () => void;
  readonly onReveal: () => void;
  readonly onClose: () => void;
}

export function RoundWordReconsultView({
  state,
  alivePlayers,
  onSelectPlayer,
  onBackToSelection,
  onReveal,
  onClose,
}: RoundWordReconsultViewProps) {
  if (state.step === 'selecting') {
    return (
      <View style={styles.body}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <CordelCard size="sm" contentStyle={styles.headerCard}>
            <Text style={styles.headerTag}>MODO CONSULTA</Text>
            <Text style={styles.headerTitle}>Quem vai rever a palavra?</Text>
            <Text style={styles.headerSubtitle}>
              Toque no seu nome para conferir sua palavra ou papel em segredo.
            </Text>
          </CordelCard>

          <View style={styles.playerGrid}>
            {alivePlayers.map((player) => (
              <View key={player.id} style={styles.playerCardSlot}>
                <View pointerEvents="none" style={styles.playerCardShadow} />
                <Pressable
                  style={({ pressed }) => [
                    styles.playerCard,
                    pressed && styles.playerCardPressed,
                  ]}
                  onPress={() => onSelectPlayer(player)}
                  accessibilityRole="button"
                  accessibilityLabel={`Rever palavra de ${player.name}`}
                >
                  <Text style={styles.playerName} numberOfLines={1}>
                    {player.name}
                  </Text>
                  <Text style={styles.playerHint}>Toque para consultar</Text>
                </Pressable>
              </View>
            ))}
          </View>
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
    );
  }

  const isRevealed = state.step === 'revealed';

  return (
    <View style={styles.revealBody}>
      <View style={styles.cardArea}>
        <SecretRevealCard
          player={state.player}
          isWordVisible={isRevealed}
          instructionLabel="PASSE O CELULAR PARA"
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
              onPress={onReveal}
            />
            <PrimaryButton
              label="Voltar"
              tone="surface"
              size="sm"
              onPress={onBackToSelection}
            />
          </>
        )}
      </View>
    </View>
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
  playerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  playerCardSlot: {
    position: 'relative',
    width: '48%',
    flexGrow: 1,
    minWidth: 136,
    paddingRight: 4,
    paddingBottom: 4,
  },
  playerCardShadow: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: 0,
    bottom: 0,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.ink,
  },
  playerCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: theme.borderWidth.card,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.md,
    padding: 12,
    gap: 3,
  },
  playerCardPressed: {
    backgroundColor: theme.colors.solSoft,
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  playerName: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 15,
    color: theme.colors.ink,
  },
  playerHint: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    color: theme.colors.mandacaru,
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

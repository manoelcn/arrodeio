import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FACTION_WINNER_TITLE, ROLE_LABEL, WIN_REASON_TEXT } from '../game/labels';
import type {
  Faction,
  FinishedMatchState,
  MatchScoreEntry,
  Role,
  ScoreboardEntry,
} from '../game/types';
import { theme } from '../theme/theme';

const FACTION_BANNER_BG: Record<Faction, string> = {
  civil: theme.colors.mandacaru,
  desenrolado: theme.colors.desenrolado,
  aluado: theme.colors.aluado,
};

const ROLE_PILL_STYLE: Record<
  Role,
  { readonly bg: string; readonly color: string }
> = {
  civil: { bg: theme.colors.mandacaruSoft, color: theme.colors.mandacaru },
  desenrolado: {
    bg: theme.colors.desenroladoSoft,
    color: theme.colors.desenrolado,
  },
  aluado: { bg: theme.colors.aluadoSoft, color: theme.colors.aluado },
};

interface MatchSummaryScreenProps {
  readonly match: FinishedMatchState;
  readonly matchPoints: readonly MatchScoreEntry[];
  readonly scoreboard: readonly ScoreboardEntry[];
  readonly onNewMatch: () => void;
  readonly onEndSession: () => void;
}

export function MatchSummaryScreen({
  match,
  matchPoints,
  scoreboard,
  onNewMatch,
  onEndSession,
}: MatchSummaryScreenProps) {
  const winnerTitle = FACTION_WINNER_TITLE[match.winner].toUpperCase();
  const reasonText = WIN_REASON_TEXT[match.winReason];
  const bannerBg = FACTION_BANNER_BG[match.winner];

  const playerByName = new Map(
    match.players.map((player) => [player.name, player]),
  );
  const pointsByPlayerId = new Map(
    matchPoints.map((entry) => [entry.playerId, entry.pointsEarned]),
  );

  return (
    <View style={styles.screen}>
      <View style={[styles.winnerBanner, { backgroundColor: bannerBg }]}>
        <Text style={styles.winnerTitle}>{winnerTitle}</Text>
        <Text style={styles.reasonText}>{reasonText}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.wordsGrid}>
          <View style={styles.wordTile}>
            <Text style={[styles.wordLabel, { color: theme.colors.mandacaru }]}>
              PALAVRA CIVIS
            </Text>
            <Text style={styles.wordValue}>{match.civilWord}</Text>
          </View>
          {match.desenroladoWord !== null ? (
            <View style={styles.wordTile}>
              <Text
                style={[styles.wordLabel, { color: theme.colors.desenrolado }]}
              >
                PALAVRA DESENROLADOS
              </Text>
              <Text style={styles.wordValue}>{match.desenroladoWord}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.scoreboardCard}>
          <View style={styles.scoreboardHeader}>
            <Text style={styles.scoreboardTitle}>PLACAR DA SESSÃO</Text>
            <Text style={styles.scoreboardSubtitle}>Pontos + Papel</Text>
          </View>

          <View style={styles.scoreList}>
            {scoreboard.map((entry, index) => {
              const player = playerByName.get(entry.name);
              const earned = player
                ? (pointsByPlayerId.get(player.id) ?? 0)
                : 0;
              const pill = player ? ROLE_PILL_STYLE[player.role] : null;

              return (
                <View
                  key={entry.name}
                  style={[
                    styles.scoreRow,
                    index === 0 && styles.leaderScoreRow,
                  ]}
                >
                  <View style={styles.scoreLeft}>
                    <Text style={styles.rankText}>{index + 1}º</Text>
                    <Text style={styles.playerName} numberOfLines={1}>
                      {entry.name}
                    </Text>
                    {player && pill ? (
                      <View
                        style={[styles.rolePill, { backgroundColor: pill.bg }]}
                      >
                        <Text
                          style={[styles.rolePillText, { color: pill.color }]}
                        >
                          {ROLE_LABEL[player.role].toUpperCase()}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.scoreRight}>
                    {earned > 0 ? (
                      <Text style={styles.earnedPoints}>+{earned}</Text>
                    ) : null}
                    <Text style={styles.totalPoints}>{entry.points} pts</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.endButton,
            pressed && styles.endButtonPressed,
          ]}
          onPress={onEndSession}
          accessibilityRole="button"
        >
          <Text style={styles.endButtonText}>Encerrar Sessão</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.newMatchButton,
            pressed && styles.newMatchButtonPressed,
          ]}
          onPress={onNewMatch}
          accessibilityRole="button"
        >
          <Text style={styles.newMatchButtonText}>Nova Partida →</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  winnerBanner: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.ink,
    alignItems: 'center',
    gap: 4,
  },
  winnerTitle: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 15,
    color: theme.colors.primaryText,
    textAlign: 'center',
  },
  reasonText: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 13,
    color: theme.colors.primaryText,
    textAlign: 'center',
    opacity: 0.95,
  },
  container: {
    flexGrow: 1,
    padding: theme.spacing.md,
    gap: 14,
  },
  wordsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  wordTile: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.md,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 4,
  },
  wordLabel: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 10,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  wordValue: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 18,
    color: theme.colors.ink,
    textAlign: 'center',
  },
  scoreboardCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    borderRadius: theme.radius.md,
    padding: 14,
    gap: 10,
  },
  scoreboardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scoreboardTitle: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 11,
    color: theme.colors.ink,
  },
  scoreboardSubtitle: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 11,
    color: theme.colors.textSecondary,
  },
  scoreList: {
    gap: 6,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(250, 243, 227, 0.55)',
  },
  leaderScoreRow: {
    backgroundColor: theme.colors.solSoft,
  },
  scoreLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
  },
  rankText: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 11,
    color: theme.colors.ink,
    minWidth: 22,
  },
  playerName: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.ink,
    flexShrink: 1,
  },
  rolePill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    flexShrink: 0,
  },
  rolePillText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 9,
  },
  scoreRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  earnedPoints: {
    fontFamily: theme.fonts.sansExtraBold,
    fontSize: 11,
    color: theme.colors.mandacaru,
  },
  totalPoints: {
    fontFamily: theme.fonts.pixelBold,
    fontSize: 12,
    color: theme.colors.ink,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: theme.spacing.md,
    paddingTop: 10,
    paddingBottom: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderTopWidth: 2,
    borderTopColor: 'rgba(31, 22, 41, 0.1)',
  },
  endButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.ink,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  endButtonPressed: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  endButtonText: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 14,
    color: theme.colors.ink,
  },
  newMatchButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.primary,
    ...theme.buttonFrame,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  newMatchButtonPressed: {
    ...theme.buttonFramePressed,
    backgroundColor: theme.colors.primaryPressed,
  },
  newMatchButtonText: {
    fontFamily: theme.fonts.displayBold,
    fontSize: 14,
    color: theme.colors.primaryText,
  },
});

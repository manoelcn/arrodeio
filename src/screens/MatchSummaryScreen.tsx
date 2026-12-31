import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { CordelCard } from '../components/CordelCard';
import { PixelSprite } from '../components/PixelSprite';
import { PrimaryButton } from '../components/PrimaryButton';
import {
  GROUP_WINNER_TITLE,
  ROLE_LABEL,
  WIN_REASON_TEXT,
} from '../game/labels';
import type {
  Group,
  FinishedMatchState,
  MatchScoreEntry,
  Role,
  ScoreboardEntry,
} from '../game/types';
import { theme } from '../theme/theme';

const GROUP_BANNER_BG: Record<Group, string> = {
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
  const winnerTitle = GROUP_WINNER_TITLE[match.winner].toUpperCase();
  const reasonText = WIN_REASON_TEXT[match.winReason];
  const bannerBg = GROUP_BANNER_BG[match.winner];

  const playerByName = new Map(
    match.players.map((player) => [player.name, player]),
  );
  const pointsByPlayerId = new Map(
    matchPoints.map((entry) => [entry.playerId, entry.pointsEarned]),
  );

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <CordelCard
          size="md"
          backgroundColor={bannerBg}
          contentStyle={styles.winnerBanner}
        >
          <View style={styles.winnerSpriteFrame}>
            <PixelSprite name={match.winner} size={64} animate="bob" />
          </View>
          <Text style={styles.winnerTitle}>{winnerTitle}</Text>
          <Text style={styles.reasonText}>{reasonText}</Text>
        </CordelCard>

        <View style={styles.wordsGrid}>
          <CordelCard
            size="sm"
            style={styles.wordTileWrapper}
            contentStyle={styles.wordTile}
          >
            <Text style={[styles.wordLabel, { color: theme.colors.mandacaru }]}>
              PALAVRA CIVIS
            </Text>
            <Text style={styles.wordValue}>{match.civilWord}</Text>
          </CordelCard>

          <CordelCard
            size="sm"
            style={styles.wordTileWrapper}
            contentStyle={styles.wordTile}
          >
            <Text
              style={[styles.wordLabel, { color: theme.colors.desenrolado }]}
            >
              PALAVRA DESENROLADOS
            </Text>
            <Text style={styles.wordValue}>{match.desenroladoWord ?? '—'}</Text>
          </CordelCard>
        </View>

        <CordelCard size="sm" contentStyle={styles.scoreboardCard}>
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
        </CordelCard>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          label="Encerrar sessão"
          tone="surface"
          size="sm"
          style={styles.footerButton}
          onPress={onEndSession}
        />
        <PrimaryButton
          label="Nova partida"
          tone="barro"
          size="sm"
          style={styles.footerButton}
          onPress={onNewMatch}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    padding: theme.spacing.md,
    gap: 14,
  },
  winnerBanner: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 18,
    alignItems: 'center',
    gap: 8,
  },
  winnerSpriteFrame: {
    width: 80,
    height: 80,
    borderRadius: theme.radius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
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
  wordsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  wordTileWrapper: {
    flex: 1,
  },
  wordTile: {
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
    borderTopWidth: 2,
    borderTopColor: 'rgba(31, 22, 41, 0.12)',
  },
  footerButton: {
    flex: 1,
  },
});

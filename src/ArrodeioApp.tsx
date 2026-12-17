import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  initialWindowMetrics,
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';
import {
  createMemoryKeyValueStore,
  type KeyValueStore,
} from './boundaries/keyValueStore';
import {
  defaultRandomSource,
  type RandomSource,
} from './boundaries/randomSource';
import { DEFAULT_WORD_PAIRS } from './game/defaultWordPairs';
import {
  eliminatePlayer,
  hideAndAdvanceReveal,
  recordRoundTie,
  revealCurrentPlayerWord,
  startMatch,
  submitAluadoGuess,
} from './game/engine';
import {
  applyMatchToScoreboard,
  calculateMatchPoints,
} from './game/scoreboard';
import type {
  MatchState,
  RoleCounts,
  ScoreboardEntry,
  WordPair,
} from './game/types';
import { AluadoGuessScreen } from './screens/AluadoGuessScreen';
import { MatchSummaryScreen } from './screens/MatchSummaryScreen';
import { RoundScreen } from './screens/RoundScreen';
import { SessionSetupScreen } from './screens/SessionSetupScreen';
import { WordRevealScreen } from './screens/WordRevealScreen';
import {
  loadLastSessionNames,
  saveLastSessionNames,
} from './storage/sessionStorage';
import { theme } from './theme/theme';

export interface ArrodeioAppProps {
  readonly random?: RandomSource;
  readonly wordPairs?: readonly WordPair[];
  readonly store?: KeyValueStore;
}

export function ArrodeioApp({
  random = defaultRandomSource,
  wordPairs = DEFAULT_WORD_PAIRS,
  store,
}: ArrodeioAppProps) {
  const fallbackStore = useMemo(() => createMemoryKeyValueStore(), []);
  const activeStore = store ?? fallbackStore;

  const [sessionNames, setSessionNames] = useState<string[]>([]);
  const [scoreboard, setScoreboard] = useState<ScoreboardEntry[]>([]);
  const [match, setMatch] = useState<MatchState | null>(null);
  const [showAbandonModal, setShowAbandonModal] = useState(false);

  useEffect(() => {
    let active = true;
    void loadLastSessionNames(activeStore).then((loadedNames) => {
      if (active && loadedNames.length > 0) {
        setSessionNames((current) =>
          current.length === 0 ? loadedNames : current,
        );
      }
    });
    return () => {
      active = false;
    };
  }, [activeStore]);

  const applyMatchTransition = (nextMatch: MatchState) => {
    setMatch(nextMatch);
    if (nextMatch.phase === 'finished') {
      setScoreboard((current) => applyMatchToScoreboard(current, nextMatch));
    }
  };

  const handleStartMatch = (playerNames: string[], roleCounts: RoleCounts) => {
    setSessionNames(playerNames);
    void saveLastSessionNames(activeStore, playerNames);
    setMatch(startMatch({ playerNames, roleCounts, wordPairs, random }));
  };

  const handleRevealWord = () => {
    setMatch((current) => (current ? revealCurrentPlayerWord(current) : null));
  };

  const handleHideAndAdvance = () => {
    setMatch((current) =>
      current ? hideAndAdvanceReveal(current, random) : null,
    );
  };

  const handleEliminatePlayer = (playerId: string) => {
    if (!match) {
      return;
    }
    applyMatchTransition(eliminatePlayer(match, playerId, random));
  };

  const handleRecordTie = () => {
    setMatch((current) => (current ? recordRoundTie(current, random) : null));
  };

  const handleSubmitAluadoGuess = (guess: string) => {
    if (!match) {
      return;
    }
    applyMatchTransition(submitAluadoGuess(match, guess, random));
  };

  const handleConfirmAbandonMatch = () => {
    setShowAbandonModal(false);
    setMatch(null);
  };

  const handleNewMatch = () => {
    setMatch(null);
  };

  const handleEndSession = () => {
    setScoreboard([]);
    setMatch(null);
  };

  const isMatchInProgress = match !== null && match.phase !== 'finished';

  const renderScreen = () => {
    if (!match) {
      return (
        <SessionSetupScreen
          initialNames={sessionNames}
          scoreboard={scoreboard}
          onStartMatch={handleStartMatch}
        />
      );
    }

    if (match.phase === 'reveal') {
      const currentPlayer = match.players[match.revealIndex];
      return (
        <WordRevealScreen
          player={currentPlayer}
          playerNumber={match.revealIndex + 1}
          totalPlayers={match.players.length}
          isWordVisible={match.isWordVisible}
          onRevealWord={handleRevealWord}
          onHideAndAdvance={handleHideAndAdvance}
        />
      );
    }

    if (match.phase === 'aluado_guess' && match.pendingAluadoGuess) {
      const guessingPlayer = match.players.find(
        (player) => player.id === match.pendingAluadoGuess?.playerId,
      );
      if (guessingPlayer) {
        return (
          <AluadoGuessScreen
            key={`${guessingPlayer.id}-${match.pendingAluadoGuess.reason}`}
            player={guessingPlayer}
            reason={match.pendingAluadoGuess.reason}
            onSubmitGuess={handleSubmitAluadoGuess}
          />
        );
      }
    }

    if (match.phase === 'round') {
      const alivePlayers = match.players.filter((player) => player.alive);
      const startingPlayer =
        alivePlayers.find((player) => player.id === match.startingPlayerId) ??
        alivePlayers[0];

      return (
        <RoundScreen
          roundNumber={match.roundNumber}
          startingPlayer={startingPlayer}
          alivePlayers={alivePlayers}
          lastEliminatedPlayer={match.lastEliminatedPlayer}
          lastRoundWasTie={match.lastRoundWasTie}
          lastAluadoGuess={match.lastAluadoGuess}
          onEliminatePlayer={handleEliminatePlayer}
          onRecordTie={handleRecordTie}
        />
      );
    }

    const matchPoints = calculateMatchPoints(match);

    return (
      <MatchSummaryScreen
        match={match}
        matchPoints={matchPoints}
        scoreboard={scoreboard}
        onNewMatch={handleNewMatch}
        onEndSession={handleEndSession}
      />
    );
  };

  return (
    <SafeAreaProvider
      initialMetrics={
        initialWindowMetrics ?? {
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }
      }
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        {isMatchInProgress ? (
          <View style={styles.matchTopBar}>
            <Pressable
              style={({ pressed }) => [
                styles.abandonTrigger,
                pressed && styles.buttonPressed,
              ]}
              onPress={() => setShowAbandonModal(true)}
              accessibilityRole="button"
            >
              <Text style={styles.abandonTriggerText}>Encerrar partida</Text>
            </Pressable>
          </View>
        ) : null}
        {renderScreen()}

        <Modal
          visible={showAbandonModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAbandonModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Encerrar partida?</Text>
              <Text style={styles.modalBody}>
                A partida em andamento será abandonada e o placar da sessão não
                será alterado.
              </Text>
              <View style={styles.modalActions}>
                <Pressable
                  style={({ pressed }) => [
                    styles.cancelButton,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={() => setShowAbandonModal(false)}
                  accessibilityRole="button"
                >
                  <Text style={styles.cancelButtonText}>Continuar partida</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [
                    styles.confirmButton,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={handleConfirmAbandonMatch}
                  accessibilityRole="button"
                >
                  <Text style={styles.confirmButtonText}>Abandonar partida</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  matchTopBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.xs,
  },
  abandonTrigger: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  abandonTriggerText: {
    fontSize: theme.fontSize.caption,
    fontWeight: '700',
    color: theme.colors.danger,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  modalCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  modalTitle: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '800',
    color: theme.colors.text,
  },
  modalBody: {
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
    lineHeight: 24,
  },
  modalActions: {
    gap: theme.spacing.sm,
  },
  cancelButton: {
    minHeight: 52,
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.text,
  },
  confirmButton: {
    minHeight: 54,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: theme.fontSize.body,
    fontWeight: '800',
    color: theme.colors.primaryText,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});

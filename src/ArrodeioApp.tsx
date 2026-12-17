import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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
import { ConfirmModal } from './components/ConfirmModal';
import { HowToPlayModal } from './components/HowToPlayModal';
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
  WordPairDeckFilter,
} from './game/types';
import { AluadoGuessScreen } from './screens/AluadoGuessScreen';
import { MatchSummaryScreen } from './screens/MatchSummaryScreen';
import { RoundScreen } from './screens/RoundScreen';
import { SessionSetupScreen } from './screens/SessionSetupScreen';
import {
  WordPairsScreen,
  type WordPairActionResult,
} from './screens/WordPairsScreen';
import { WordRevealScreen } from './screens/WordRevealScreen';
import {
  loadLastSessionNames,
  saveLastSessionNames,
} from './storage/sessionStorage';
import {
  addCustomWordPair,
  appendUsedWordPairId,
  deleteCustomWordPair,
  getActiveWordPairPool,
  loadCustomWordPairs,
  loadUsedWordPairIds,
  prepareWordPairsForDraw,
  resetUsedWordPairHistory,
  saveUsedWordPairIds,
  updateCustomWordPair,
} from './storage/wordPairRepository';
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
  const [draftRoleCounts, setDraftRoleCounts] = useState<RoleCounts | null>(
    null,
  );
  const [scoreboard, setScoreboard] = useState<ScoreboardEntry[]>([]);
  const [customPairs, setCustomPairs] = useState<WordPair[]>([]);
  const [usedPairIds, setUsedPairIds] = useState<string[]>([]);
  const [deckFilter, setDeckFilter] = useState<WordPairDeckFilter>('all');
  const [showWordPairsScreen, setShowWordPairsScreen] = useState(false);
  const [match, setMatch] = useState<MatchState | null>(null);
  const [showAbandonModal, setShowAbandonModal] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([
      loadLastSessionNames(activeStore),
      loadCustomWordPairs(activeStore),
      loadUsedWordPairIds(activeStore),
    ])
      .then(([loadedNames, loadedCustomPairs, loadedUsedIds]) => {
        if (!active) {
          return;
        }
        if (loadedNames.length > 0) {
          setSessionNames((current) =>
            current.length === 0 ? loadedNames : current,
          );
        }
        if (loadedCustomPairs.length > 0) {
          setCustomPairs((current) =>
            current.length === 0 ? loadedCustomPairs : current,
          );
        }
        if (loadedUsedIds.length > 0) {
          setUsedPairIds((current) =>
            current.length === 0 ? loadedUsedIds : current,
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [activeStore]);

  const effectiveDeckFilter: WordPairDeckFilter =
    customPairs.length === 0 ? 'all' : deckFilter;

  const knownPairIds = useMemo(
    () => new Set([...wordPairs, ...customPairs].map((pair) => pair.id)),
    [wordPairs, customPairs],
  );
  const usedPairCount = useMemo(
    () => usedPairIds.filter((id) => knownPairIds.has(id)).length,
    [usedPairIds, knownPairIds],
  );

  const applyMatchTransition = (nextMatch: MatchState) => {
    setMatch(nextMatch);
    if (nextMatch.phase === 'finished') {
      setScoreboard((current) => applyMatchToScoreboard(current, nextMatch));
    }
  };

  const handleStartMatch = (playerNames: string[], roleCounts: RoleCounts) => {
    setSessionNames(playerNames);
    setDraftRoleCounts(null);
    void saveLastSessionNames(activeStore, playerNames).catch(() => {});

    const activePool = getActiveWordPairPool(
      wordPairs,
      customPairs,
      effectiveDeckFilter,
    );
    const prepared = prepareWordPairsForDraw(activePool, usedPairIds);
    const nextMatch = startMatch({
      playerNames,
      roleCounts,
      wordPairs: prepared.availablePairs,
      random,
    });

    const nextUsedIds = appendUsedWordPairId(
      prepared.baseUsedPairIds,
      nextMatch.wordPairId,
    );
    setUsedPairIds(nextUsedIds);
    void saveUsedWordPairIds(activeStore, nextUsedIds).catch(() => {});

    setMatch(nextMatch);
  };

  const handleOpenWordPairs = (
    draftNames: string[],
    currentRoleCounts: RoleCounts,
  ) => {
    setSessionNames(draftNames);
    setDraftRoleCounts(currentRoleCounts);
    setShowWordPairsScreen(true);
  };

  const handleAddCustomPair = async (
    words: readonly [string, string],
  ): Promise<WordPairActionResult> => {
    const result = await addCustomWordPair(activeStore, words, wordPairs);
    if (!result.ok) {
      return { ok: false, error: result.error };
    }
    setCustomPairs(result.pairs);
    return { ok: true };
  };

  const handleUpdateCustomPair = async (
    id: string,
    words: readonly [string, string],
  ): Promise<WordPairActionResult> => {
    const result = await updateCustomWordPair(activeStore, id, words, wordPairs);
    if (!result.ok) {
      return { ok: false, error: result.error };
    }
    setCustomPairs(result.pairs);
    return { ok: true };
  };

  const handleDeleteCustomPair = async (id: string): Promise<void> => {
    const nextPairs = await deleteCustomWordPair(activeStore, id);
    setCustomPairs(nextPairs);
    setUsedPairIds((current) => current.filter((usedId) => usedId !== id));
    if (nextPairs.length === 0) {
      setDeckFilter('all');
    }
  };

  const handleResetHistory = async (): Promise<void> => {
    await resetUsedWordPairHistory(activeStore);
    setUsedPairIds([]);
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
    if (!match && showWordPairsScreen) {
      return (
        <WordPairsScreen
          defaultPairs={wordPairs}
          customPairs={customPairs}
          usedPairCount={usedPairCount}
          onAddPair={handleAddCustomPair}
          onUpdatePair={handleUpdateCustomPair}
          onDeletePair={handleDeleteCustomPair}
          onResetHistory={handleResetHistory}
          onBack={() => setShowWordPairsScreen(false)}
        />
      );
    }

    if (!match) {
      return (
        <SessionSetupScreen
          initialNames={sessionNames}
          initialRoleCounts={draftRoleCounts}
          scoreboard={scoreboard}
          deckFilter={effectiveDeckFilter}
          defaultPairsCount={wordPairs.length}
          customPairsCount={customPairs.length}
          onChangeDeckFilter={setDeckFilter}
          onOpenWordPairs={handleOpenWordPairs}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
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
                styles.howToPlayTrigger,
                pressed && styles.buttonPressed,
              ]}
              onPress={() => setShowHowToPlay(true)}
              accessibilityRole="button"
            >
              <Text style={styles.howToPlayTriggerText}>Como jogar</Text>
            </Pressable>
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

        <ConfirmModal
          visible={showAbandonModal}
          title="Encerrar partida?"
          body="A partida em andamento será abandonada e o placar da sessão não será alterado."
          cancelLabel="Continuar partida"
          confirmLabel="Abandonar partida"
          onCancel={() => setShowAbandonModal(false)}
          onConfirm={handleConfirmAbandonMatch}
        />

        <HowToPlayModal
          visible={showHowToPlay}
          onClose={() => setShowHowToPlay(false)}
        />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.xs,
  },
  howToPlayTrigger: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  howToPlayTriggerText: {
    fontSize: theme.fontSize.caption,
    fontWeight: '700',
    color: theme.colors.primary,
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
  buttonPressed: {
    opacity: 0.85,
  },
});

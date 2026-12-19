import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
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
import { CompactButton } from './components/CompactButton';
import { ConfirmModal } from './components/ConfirmModal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { DEFAULT_WORD_PAIRS } from './game/defaultWordPairs';
import { calculateMatchPoints } from './game/scoreboard';
import type { RoleCounts, WordPair } from './game/types';
import { useSessionMatch } from './hooks/useSessionMatch';
import { useWordPairs } from './hooks/useWordPairs';
import { AluadoGuessScreen } from './screens/AluadoGuessScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MatchSummaryScreen } from './screens/MatchSummaryScreen';
import { RoundScreen } from './screens/RoundScreen';
import { SessionSetupScreen } from './screens/SessionSetupScreen';
import { WordPairsScreen } from './screens/WordPairsScreen';
import { WordRevealScreen } from './screens/WordRevealScreen';
import { theme } from './theme/theme';

type PreMatchScreen = 'home' | 'setup' | 'words';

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

  const [preMatchScreen, setPreMatchScreen] = useState<PreMatchScreen>('home');
  const [wordPairsOrigin, setWordPairsOrigin] = useState<'home' | 'setup'>('home');
  const [showAbandonModal, setShowAbandonModal] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  const deck = useWordPairs(activeStore, wordPairs);
  const session = useSessionMatch(activeStore, random);

  const handleStartMatch = (playerNames: string[], roleCounts: RoleCounts) => {
    const prepared = deck.prepareDraw();
    const nextMatch = session.beginMatch(
      playerNames,
      roleCounts,
      prepared.availablePairs,
    );
    deck.commitDrawnPair(prepared.baseUsedPairIds, nextMatch.wordPairId);
  };

  const handleOpenWordPairsFromHome = () => {
    setWordPairsOrigin('home');
    setPreMatchScreen('words');
  };

  const handleOpenWordPairsFromSetup = (
    draftNames: string[],
    currentRoleCounts: RoleCounts,
  ) => {
    session.saveDraft(draftNames, currentRoleCounts);
    setWordPairsOrigin('setup');
    setPreMatchScreen('words');
  };

  const handleConfirmAbandonMatch = () => {
    setShowAbandonModal(false);
    session.clearMatch();
    setPreMatchScreen('setup');
  };

  const handleNewMatch = () => {
    session.clearMatch();
    setPreMatchScreen('setup');
  };

  const handleEndSession = () => {
    session.endSession();
    setPreMatchScreen('home');
  };

  const { match } = session;
  const isMatchInProgress = match !== null && match.phase !== 'finished';

  const renderScreen = () => {
    if (!match && preMatchScreen === 'home') {
      return (
        <HomeScreen
          savedPlayerNames={session.sessionNames}
          onStartSession={() => setPreMatchScreen('setup')}
          onOpenWordPairs={handleOpenWordPairsFromHome}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
        />
      );
    }

    if (!match && preMatchScreen === 'words') {
      return (
        <WordPairsScreen
          defaultPairs={wordPairs}
          customPairs={deck.customPairs}
          usedPairCount={deck.usedPairCount}
          onAddPair={deck.addPair}
          onUpdatePair={deck.updatePair}
          onDeletePair={deck.deletePair}
          onResetHistory={deck.resetHistory}
          onBack={() => setPreMatchScreen(wordPairsOrigin)}
        />
      );
    }

    if (!match) {
      return (
        <SessionSetupScreen
          initialNames={session.sessionNames}
          initialRoleCounts={session.draftRoleCounts}
          scoreboard={session.scoreboard}
          deckFilter={deck.effectiveDeckFilter}
          defaultPairsCount={wordPairs.length}
          customPairsCount={deck.customPairs.length}
          onChangeDeckFilter={deck.setDeckFilter}
          onOpenWordPairs={handleOpenWordPairsFromSetup}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
          onBackToHome={() => setPreMatchScreen('home')}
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
          onRevealWord={session.revealWord}
          onHideAndAdvance={session.hideAndAdvance}
        />
      );
    }

    if (match.phase === 'aluado_guess') {
      const guessingPlayer = match.players.find(
        (player) => player.id === match.pendingAluadoGuess.playerId,
      );
      if (guessingPlayer) {
        return (
          <AluadoGuessScreen
            key={`${guessingPlayer.id}-${match.pendingAluadoGuess.reason}`}
            player={guessingPlayer}
            reason={match.pendingAluadoGuess.reason}
            onSubmitGuess={session.submitGuess}
          />
        );
      }
      return null;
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
          onEliminatePlayer={session.eliminate}
          onRecordTie={session.recordTie}
        />
      );
    }

    const matchPoints = calculateMatchPoints(match);

    return (
      <MatchSummaryScreen
        match={match}
        matchPoints={matchPoints}
        scoreboard={session.scoreboard}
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
            <CompactButton
              label="Como jogar"
              tone="sol"
              onPress={() => setShowHowToPlay(true)}
            />
            <CompactButton
              label="Encerrar partida"
              tone="danger"
              onPress={() => setShowAbandonModal(true)}
            />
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
});

import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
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
import { CordelBackground } from './components/CordelBackground';
import { HowToPlayModal } from './components/HowToPlayModal';
import {
  ScreenTransition,
  type ScreenTransitionVariant,
} from './components/ScreenTransition';
import { DEFAULT_WORD_PAIRS } from './game/defaultWordPairs';
import { calculateMatchPoints } from './game/scoreboard';
import type {
  AluadoGuessReason,
  MatchPlayer,
  MatchState,
  RoleCounts,
  WordPair,
} from './game/types';
import { useSessionMatch } from './hooks/useSessionMatch';
import { useWordPairs } from './hooks/useWordPairs';
import { AluadoGuessScreen } from './screens/AluadoGuessScreen';
import {
  type EliminatedNextStep,
  EliminatedRevealScreen,
} from './screens/EliminatedRevealScreen';
import { HomeScreen } from './screens/HomeScreen';
import { HowToPlayScreen } from './screens/HowToPlayScreen';
import { MatchSummaryScreen } from './screens/MatchSummaryScreen';
import { RoundScreen } from './screens/RoundScreen';
import { SessionSetupScreen } from './screens/SessionSetupScreen';
import { WordPairsScreen } from './screens/WordPairsScreen';
import { WordRevealScreen } from './screens/WordRevealScreen';
import { theme } from './theme/theme';

type PreMatchScreen = 'home' | 'setup' | 'words' | 'howto';

function getEliminatedNextStep(match: MatchState): EliminatedNextStep {
  if (match.phase === 'finished') {
    return 'finished';
  }
  if (match.phase === 'aluado_guess') {
    return match.pendingAluadoGuess.reason === 'final_duel'
      ? 'final_duel'
      : 'aluado_guess';
  }
  return 'round';
}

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
  const [preMatchTransition, setPreMatchTransition] =
    useState<ScreenTransitionVariant>('fade');
  const [showEliminatedReveal, setShowEliminatedReveal] = useState(false);
  const [pendingMissedGuess, setPendingMissedGuess] = useState<{
    readonly player: MatchPlayer;
    readonly reason: AluadoGuessReason;
  } | null>(null);
  const [showAbandonModal, setShowAbandonModal] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  const deck = useWordPairs(activeStore, wordPairs);
  const session = useSessionMatch(activeStore, random);

  const navigatePreMatch = (
    next: PreMatchScreen,
    variant: ScreenTransitionVariant,
  ) => {
    setPreMatchTransition(variant);
    setPreMatchScreen(next);
  };

  const resetMatchInterstitials = () => {
    setShowEliminatedReveal(false);
    setPendingMissedGuess(null);
  };

  const handleStartMatch = (
    playerNames: string[],
    roleCounts: RoleCounts,
    allowAluadoFirstRoundStart: boolean,
  ) => {
    resetMatchInterstitials();
    const prepared = deck.prepareDraw();
    const nextMatch = session.beginMatch(
      playerNames,
      roleCounts,
      prepared.availablePairs,
      allowAluadoFirstRoundStart,
    );
    deck.commitDrawnPair(prepared.baseUsedPairIds, nextMatch.wordPairId);
  };

  const handleEliminatePlayer = (playerId: string) => {
    session.eliminate(playerId);
    setShowEliminatedReveal(true);
  };

  const handleSubmitAluadoGuess = (
    player: MatchPlayer,
    reason: AluadoGuessReason,
    guess: string,
  ) => {
    const nextMatch = session.submitGuess(guess);
    if (nextMatch && nextMatch.phase === 'round') {
      setPendingMissedGuess({ player, reason });
    } else {
      setPendingMissedGuess(null);
    }
  };

  const handleBackToHomeFromSetup = (
    draftNames: string[],
    currentRoleCounts: RoleCounts,
    allowAluadoFirstRoundStart: boolean,
  ) => {
    session.saveDraft(draftNames, currentRoleCounts, allowAluadoFirstRoundStart);
    navigatePreMatch('home', 'back');
  };

  const handleConfirmAbandonMatch = () => {
    setShowAbandonModal(false);
    resetMatchInterstitials();
    session.clearMatch();
    navigatePreMatch('setup', 'back');
  };

  const handleNewMatch = () => {
    resetMatchInterstitials();
    session.clearMatch();
    navigatePreMatch('setup', 'back');
  };

  const handleEndSession = () => {
    resetMatchInterstitials();
    session.endSession();
    navigatePreMatch('home', 'back');
  };

  const { match } = session;

  const renderScreen = (): {
    readonly key: string;
    readonly variant: ScreenTransitionVariant;
    readonly content: React.ReactNode;
  } => {
    if (!match && preMatchScreen === 'home') {
      return {
        key: 'pre-home',
        variant: preMatchTransition,
        content: (
          <HomeScreen
            onStartSession={() => navigatePreMatch('setup', 'forward')}
            onOpenWordPairs={() => navigatePreMatch('words', 'forward')}
            onOpenHowToPlay={() => navigatePreMatch('howto', 'forward')}
          />
        ),
      };
    }

    if (!match && preMatchScreen === 'howto') {
      return {
        key: 'pre-howto',
        variant: preMatchTransition,
        content: (
          <HowToPlayScreen onBack={() => navigatePreMatch('home', 'back')} />
        ),
      };
    }

    if (!match && preMatchScreen === 'words') {
      return {
        key: 'pre-words',
        variant: preMatchTransition,
        content: (
          <WordPairsScreen
            defaultPairs={wordPairs}
            customPairs={deck.customPairs}
            usedPairIds={deck.usedPairIds}
            usedPairCount={deck.usedPairCount}
            onAddPair={deck.addPair}
            onUpdatePair={deck.updatePair}
            onDeletePair={deck.deletePair}
            onResetHistory={deck.resetHistory}
            onBack={() => navigatePreMatch('home', 'back')}
          />
        ),
      };
    }

    if (!match) {
      return {
        key: 'pre-setup',
        variant: preMatchTransition,
        content: (
          <SessionSetupScreen
            initialNames={session.sessionNames}
            initialRoleCounts={session.draftRoleCounts}
            initialAllowAluadoFirstRoundStart={
              session.allowAluadoFirstRoundStart
            }
            scoreboard={session.scoreboard}
            onBackToHome={handleBackToHomeFromSetup}
            onStartMatch={handleStartMatch}
          />
        ),
      };
    }

    if (showEliminatedReveal && match.lastEliminatedPlayer) {
      return {
        key: `eliminated-${match.lastEliminatedPlayer.id}`,
        variant: 'pop',
        content: (
          <EliminatedRevealScreen
            player={match.lastEliminatedPlayer}
            nextStep={getEliminatedNextStep(match)}
            onContinue={() => setShowEliminatedReveal(false)}
          />
        ),
      };
    }

    if (match.phase === 'reveal') {
      const currentPlayer = match.players[match.revealIndex];
      return {
        key: `reveal-${currentPlayer.id}`,
        variant: 'forward',
        content: (
          <WordRevealScreen
            player={currentPlayer}
            playerNumber={match.revealIndex + 1}
            totalPlayers={match.players.length}
            isWordVisible={match.isWordVisible}
            onRevealWord={session.revealWord}
            onHideAndAdvance={session.hideAndAdvance}
            onOpenHowToPlay={() => setShowHowToPlay(true)}
            onAbandonMatch={() => setShowAbandonModal(true)}
          />
        ),
      };
    }

    if (pendingMissedGuess) {
      return {
        key: `aluado-${pendingMissedGuess.player.id}-${pendingMissedGuess.reason}`,
        variant: 'pop',
        content: (
          <AluadoGuessScreen
            key={`${pendingMissedGuess.player.id}-${pendingMissedGuess.reason}`}
            player={pendingMissedGuess.player}
            reason={pendingMissedGuess.reason}
            missedGuess
            onContinueAfterMiss={() => setPendingMissedGuess(null)}
            onOpenHowToPlay={() => setShowHowToPlay(true)}
            onAbandonMatch={() => setShowAbandonModal(true)}
          />
        ),
      };
    }

    if (match.phase === 'aluado_guess') {
      const guessingPlayer = match.players.find(
        (player) => player.id === match.pendingAluadoGuess.playerId,
      );
      if (guessingPlayer) {
        const guessReason = match.pendingAluadoGuess.reason;
        return {
          key: `aluado-${guessingPlayer.id}-${guessReason}`,
          variant: 'pop',
          content: (
            <AluadoGuessScreen
              key={`${guessingPlayer.id}-${guessReason}`}
              player={guessingPlayer}
              reason={guessReason}
              onSubmitGuess={(guess) =>
                handleSubmitAluadoGuess(guessingPlayer, guessReason, guess)
              }
              onOpenHowToPlay={() => setShowHowToPlay(true)}
              onAbandonMatch={() => setShowAbandonModal(true)}
            />
          ),
        };
      }
      return {
        key: 'empty',
        variant: 'fade',
        content: null,
      };
    }

    if (match.phase === 'round') {
      const alivePlayers = match.players.filter((player) => player.alive);
      const startingPlayer =
        alivePlayers.find((player) => player.id === match.startingPlayerId) ??
        alivePlayers[0];

      return {
        key: `round-${match.roundNumber}`,
        variant: 'forward',
        content: (
          <RoundScreen
            roundNumber={match.roundNumber}
            startingPlayer={startingPlayer}
            alivePlayers={alivePlayers}
            lastRoundWasTie={match.lastRoundWasTie}
            onEliminatePlayer={handleEliminatePlayer}
            onRecordTie={session.recordTie}
            onOpenHowToPlay={() => setShowHowToPlay(true)}
            onAbandonMatch={() => setShowAbandonModal(true)}
          />
        ),
      };
    }

    const matchPoints = calculateMatchPoints(match);

    return {
      key: `summary-${match.winner}-${match.wordPairId}`,
      variant: 'pop',
      content: (
        <MatchSummaryScreen
          match={match}
          matchPoints={matchPoints}
          scoreboard={session.scoreboard}
          onNewMatch={handleNewMatch}
          onEndSession={handleEndSession}
        />
      ),
    };
  };

  const activeScreen = renderScreen();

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
        <CordelBackground />
        <StatusBar style="dark" />
        <ScreenTransition key={activeScreen.key} variant={activeScreen.variant}>
          {activeScreen.content}
        </ScreenTransition>

        <ConfirmModal
          visible={showAbandonModal}
          title="Abandonar partida?"
          body="A partida atual será encerrada sem alterar o Placar acumulado da Sessão."
          cancelLabel="Continuar"
          confirmLabel="Abandonar"
          tone="barro"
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
});

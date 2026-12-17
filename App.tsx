import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import {
  initialWindowMetrics,
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';
import type { KeyValueStore } from './src/boundaries/keyValueStore';
import {
  defaultRandomSource,
  type RandomSource,
} from './src/boundaries/randomSource';
import { DEFAULT_WORD_PAIRS } from './src/game/defaultWordPairs';
import {
  eliminatePlayer,
  hideAndAdvanceReveal,
  revealCurrentPlayerWord,
  startMatch,
} from './src/game/engine';
import type { MatchState, WordPair } from './src/game/types';
import { MatchSummaryScreen } from './src/screens/MatchSummaryScreen';
import { RoundScreen } from './src/screens/RoundScreen';
import { SessionSetupScreen } from './src/screens/SessionSetupScreen';
import { WordRevealScreen } from './src/screens/WordRevealScreen';
import { theme } from './src/theme/theme';

export interface ArrodeioAppProps {
  readonly random?: RandomSource;
  readonly wordPairs?: readonly WordPair[];
  readonly store?: KeyValueStore;
}

export function ArrodeioApp({
  random = defaultRandomSource,
  wordPairs = DEFAULT_WORD_PAIRS,
}: ArrodeioAppProps) {
  const [sessionNames, setSessionNames] = useState<string[]>([]);
  const [match, setMatch] = useState<MatchState | null>(null);

  const handleStartMatch = (playerNames: string[]) => {
    setSessionNames(playerNames);
    setMatch(startMatch({ playerNames, wordPairs, random }));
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
    setMatch((current) =>
      current ? eliminatePlayer(current, playerId, random) : null,
    );
  };

  const handleNewMatch = () => {
    setMatch(null);
  };

  const renderScreen = () => {
    if (!match) {
      return (
        <SessionSetupScreen
          initialNames={sessionNames}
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
          onEliminatePlayer={handleEliminatePlayer}
        />
      );
    }

    return <MatchSummaryScreen match={match} onNewMatch={handleNewMatch} />;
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
        {renderScreen()}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

export default function App() {
  return <ArrodeioApp />;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
});

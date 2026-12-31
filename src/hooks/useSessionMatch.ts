import { useEffect, useRef, useState } from 'react';
import type { KeyValueStore } from '../boundaries/keyValueStore';
import type { RandomSource } from '../boundaries/randomSource';
import {
  eliminatePlayer,
  hideAndAdvanceReveal,
  recordRoundTie,
  revealCurrentPlayerWord,
  startMatch,
  submitAluadoGuess,
} from '../game/engine';
import { applyMatchToScoreboard } from '../game/scoreboard';
import type {
  MatchState,
  RoleCounts,
  ScoreboardEntry,
  WordPair,
} from '../game/types';
import {
  loadAllowAluadoFirstRoundStart,
  loadLastSessionNames,
  saveAllowAluadoFirstRoundStart,
  saveLastSessionNames,
} from '../storage/sessionStorage';

export function useSessionMatch(store: KeyValueStore, random: RandomSource) {
  const [sessionNames, setSessionNames] = useState<string[]>([]);
  const [draftRoleCounts, setDraftRoleCounts] = useState<RoleCounts | null>(
    null,
  );
  const [allowAluadoFirstRoundStart, setAllowAluadoFirstRoundStart] =
    useState(false);
  const hasEditedAllowAluadoRef = useRef(false);
  const [scoreboard, setScoreboard] = useState<ScoreboardEntry[]>([]);
  const [match, setMatch] = useState<MatchState | null>(null);

  useEffect(() => {
    let active = true;
    void loadLastSessionNames(store)
      .then((loadedNames) => {
        if (!active || loadedNames.length === 0) {
          return;
        }
        setSessionNames((current) =>
          current.length === 0 ? loadedNames : current,
        );
      })
      .catch(() => {});

    void loadAllowAluadoFirstRoundStart(store)
      .then((loadedAllowed) => {
        if (!active || hasEditedAllowAluadoRef.current) {
          return;
        }
        setAllowAluadoFirstRoundStart(loadedAllowed);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [store]);

  const applyMatchTransition = (nextMatch: MatchState) => {
    setMatch(nextMatch);
    if (nextMatch.phase === 'finished') {
      setScoreboard((current) => applyMatchToScoreboard(current, nextMatch));
    }
  };

  const beginMatch = (
    playerNames: string[],
    roleCounts: RoleCounts,
    availablePairs: readonly WordPair[],
    allowAluadoStart = false,
  ) => {
    hasEditedAllowAluadoRef.current = true;
    setSessionNames(playerNames);
    setDraftRoleCounts(null);
    setAllowAluadoFirstRoundStart(allowAluadoStart);
    void saveLastSessionNames(store, playerNames).catch(() => {});
    void saveAllowAluadoFirstRoundStart(store, allowAluadoStart).catch(
      () => {},
    );

    const nextMatch = startMatch({
      playerNames,
      roleCounts,
      allowAluadoFirstRoundStart: allowAluadoStart,
      wordPairs: availablePairs,
      random,
    });
    setMatch(nextMatch);
    return nextMatch;
  };

  const saveDraft = (
    draftNames: string[],
    currentRoleCounts: RoleCounts,
    allowAluadoStart: boolean,
  ) => {
    hasEditedAllowAluadoRef.current = true;
    setSessionNames(draftNames);
    setDraftRoleCounts(currentRoleCounts);
    setAllowAluadoFirstRoundStart(allowAluadoStart);
  };

  const revealWord = () => {
    setMatch((current) => (current ? revealCurrentPlayerWord(current) : null));
  };

  const hideAndAdvance = () => {
    setMatch((current) =>
      current ? hideAndAdvanceReveal(current, random) : null,
    );
  };

  const eliminate = (playerId: string) => {
    if (!match) {
      return;
    }
    applyMatchTransition(eliminatePlayer(match, playerId, random));
  };

  const recordTie = () => {
    setMatch((current) => (current ? recordRoundTie(current, random) : null));
  };

  const submitGuess = (guess: string): MatchState | null => {
    if (!match) {
      return null;
    }
    const nextMatch = submitAluadoGuess(match, guess, random);
    applyMatchTransition(nextMatch);
    return nextMatch;
  };

  const clearMatch = () => {
    setMatch(null);
  };

  const endSession = () => {
    setScoreboard([]);
    setMatch(null);
  };

  return {
    sessionNames,
    draftRoleCounts,
    allowAluadoFirstRoundStart,
    scoreboard,
    match,
    beginMatch,
    saveDraft,
    revealWord,
    hideAndAdvance,
    eliminate,
    recordTie,
    submitGuess,
    clearMatch,
    endSession,
  };
}

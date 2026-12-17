import type { MatchScoreEntry, MatchState, ScoreboardEntry } from './types';

export const CIVIL_WIN_POINTS = 2;
export const GAIATO_WIN_POINTS = 10;
export const ALUADO_WIN_POINTS = 6;

function normalizePlayerKey(name: string): string {
  return name.trim().toLocaleLowerCase('pt-BR');
}

function sortScoreboard(entries: readonly ScoreboardEntry[]): ScoreboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.points !== a.points) {
      return b.points - a.points;
    }
    return a.name.localeCompare(b.name, 'pt-BR');
  });
}

export function calculateMatchPoints(match: MatchState): MatchScoreEntry[] {
  if (match.phase !== 'finished' || !match.winner) {
    throw new Error('Can only calculate points for a finished match.');
  }

  return match.players.map((player) => {
    let pointsEarned = 0;

    if (match.winner === 'civil' && player.role === 'civil') {
      pointsEarned = CIVIL_WIN_POINTS;
    } else if (match.winner === 'gaiato' && player.role === 'gaiato') {
      pointsEarned = GAIATO_WIN_POINTS;
    } else if (match.winner === 'aluado') {
      if (match.winReason === 'aluado_guess_correct') {
        if (player.id === match.lastAluadoGuess?.playerId) {
          pointsEarned = ALUADO_WIN_POINTS;
        }
      } else if (player.role === 'aluado') {
        pointsEarned = ALUADO_WIN_POINTS;
      }
    }

    return {
      playerId: player.id,
      playerName: player.name,
      pointsEarned,
    };
  });
}

export function syncScoreboardPlayers(
  scoreboard: readonly ScoreboardEntry[],
  playerNames: readonly string[],
): ScoreboardEntry[] {
  const previousPointsByKey = new Map<string, number>();
  for (const entry of scoreboard) {
    previousPointsByKey.set(normalizePlayerKey(entry.name), entry.points);
  }

  const synced: ScoreboardEntry[] = playerNames.map((rawName) => {
    const trimmed = rawName.trim();
    const existingPoints = previousPointsByKey.get(normalizePlayerKey(trimmed)) ?? 0;
    return {
      name: trimmed,
      points: existingPoints,
    };
  });

  return sortScoreboard(synced);
}

export function applyMatchToScoreboard(
  scoreboard: readonly ScoreboardEntry[],
  match: MatchState,
): ScoreboardEntry[] {
  const matchPoints = calculateMatchPoints(match);
  const previousPointsByKey = new Map<string, number>();
  for (const entry of scoreboard) {
    previousPointsByKey.set(normalizePlayerKey(entry.name), entry.points);
  }

  const updated: ScoreboardEntry[] = matchPoints.map((entry) => {
    const key = normalizePlayerKey(entry.playerName);
    const previousPoints = previousPointsByKey.get(key) ?? 0;
    return {
      name: entry.playerName,
      points: previousPoints + entry.pointsEarned,
    };
  });

  return sortScoreboard(updated);
}

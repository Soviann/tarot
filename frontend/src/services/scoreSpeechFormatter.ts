export interface SpeechScoreEntry {
  playerName: string;
  score: number;
}

export interface FormatScoresForSpeechOptions {
  gameCount?: number;
  isFinal?: boolean;
}

function formatPoints(score: number): string {
  const abs = Math.abs(score);
  const unit = abs <= 1 ? "point" : "points";
  return score < 0 ? `moins ${abs} ${unit}` : `${score} ${unit}`;
}

function joinFrenchNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} et ${names[1]}`;
  return `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`;
}

function formatPrefix(options?: FormatScoresForSpeechOptions): string {
  if (options?.isFinal) {
    return "Classement final.";
  }
  if (options?.gameCount !== undefined && options.gameCount > 0) {
    const unit = options.gameCount === 1 ? "donne" : "donnes";
    return `Après ${options.gameCount} ${unit}.`;
  }
  return "Scores actuels.";
}

interface ScoreGroup {
  names: string[];
  rank: number;
  score: number;
}

function groupByRank(sorted: SpeechScoreEntry[]): ScoreGroup[] {
  const groups: ScoreGroup[] = [];
  let rank = 1;

  for (let i = 0; i < sorted.length; i++) {
    const entry = sorted[i];
    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.score === entry.score) {
      lastGroup.names.push(entry.playerName);
    } else {
      rank = i + 1;
      groups.push({ names: [entry.playerName], rank, score: entry.score });
    }
  }

  return groups;
}

function formatGroupSentence(group: ScoreGroup, totalPlayers: number): string {
  const pointsText = formatPoints(group.score);
  const namesText = joinFrenchNames(group.names);
  const isTied = group.names.length > 1;

  if (group.rank === 1) {
    if (totalPlayers === 1) {
      return `${namesText} a ${pointsText}.`;
    }
    if (isTied) {
      return `À égalité en tête, ${namesText} avec ${pointsText}.`;
    }
    return `${namesText} est en tête avec ${pointsText}.`;
  }

  if (isTied) {
    return `À égalité en ${group.rank}e position, ${namesText} avec ${pointsText}.`;
  }
  return `${group.rank}e, ${namesText} avec ${pointsText}.`;
}

/**
 * Formats session scores into a natural French sentence for speech synthesis.
 */
export function formatScoresForSpeech(
  entries: SpeechScoreEntry[],
  options?: FormatScoresForSpeechOptions,
): string {
  if (entries.length === 0) {
    return "";
  }

  const sorted = [...entries].sort((a, b) => b.score - a.score);
  const groups = groupByRank(sorted);
  const prefix = formatPrefix(options);
  const sentences = groups.map((group) => formatGroupSentence(group, sorted.length));

  return `${prefix} ${sentences.join(" ")}`;
}

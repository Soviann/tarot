import { describe, expect, it } from "vitest";
import { formatScoresForSpeech } from "../../services/scoreSpeechFormatter";

describe("formatScoresForSpeech", () => {
  it("formats sorted scores with game count prefix (nominal)", () => {
    const result = formatScoresForSpeech(
      [
        { playerName: "Bob", score: 110 },
        { playerName: "Alice", score: 240 },
        { playerName: "Charlie", score: -50 },
      ],
      { gameCount: 8 },
    );

    expect(result).toBe(
      "Après 8 donnes. Alice est en tête avec 240 points. 2e, Bob avec 110 points. 3e, Charlie avec moins 50 points.",
    );
  });

  it("formats final ranking when isFinal is true", () => {
    const result = formatScoresForSpeech(
      [
        { playerName: "Alice", score: 100 },
        { playerName: "Bob", score: -100 },
      ],
      { gameCount: 5, isFinal: true },
    );

    expect(result).toBe(
      "Classement final. Alice est en tête avec 100 points. 2e, Bob avec moins 100 points.",
    );
  });

  it("handles singular gameCount and singular point values (boundary)", () => {
    const result = formatScoresForSpeech(
      [
        { playerName: "Alice", score: 1 },
        { playerName: "Bob", score: 0 },
        { playerName: "Charlie", score: -1 },
      ],
      { gameCount: 1 },
    );

    expect(result).toBe(
      "Après 1 donne. Alice est en tête avec 1 point. 2e, Bob avec 0 point. 3e, Charlie avec moins 1 point.",
    );
  });

  it("handles ties at first place and subsequent positions (boundary)", () => {
    const twoTied = formatScoresForSpeech([
      { playerName: "Alice", score: 120 },
      { playerName: "Bob", score: 120 },
      { playerName: "Charlie", score: -60 },
      { playerName: "Diane", score: -60 },
    ]);

    expect(twoTied).toBe(
      "Scores actuels. À égalité en tête, Alice et Bob avec 120 points. À égalité en 3e position, Charlie et Diane avec moins 60 points.",
    );

    const threeTied = formatScoresForSpeech([
      { playerName: "Alice", score: 0 },
      { playerName: "Bob", score: 0 },
      { playerName: "Charlie", score: 0 },
    ]);

    expect(threeTied).toBe(
      "Scores actuels. À égalité en tête, Alice, Bob et Charlie avec 0 point.",
    );
  });

  it("handles single player and empty input without mutating input (boundary / error)", () => {
    expect(formatScoresForSpeech([])).toBe("");

    const input = [
      { playerName: "Bob", score: 10 },
      { playerName: "Alice", score: 50 },
    ];
    formatScoresForSpeech(input);
    expect(input[0].playerName).toBe("Bob");

    expect(formatScoresForSpeech([{ playerName: "Alice", score: 1 }])).toBe(
      "Scores actuels. Alice a 1 point.",
    );
  });
});

import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useThemeSounds } from "../../hooks/useThemeSounds";
import { gameEvents, type GameCompletedEvent } from "../../services/gameEvents";
import { Chelem, Contract, Side } from "../../types/enums";

// Mock next-themes
let mockResolvedTheme = "doom";
vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: mockResolvedTheme }),
}));

// Mock Audio
const mockPlay = vi.fn().mockResolvedValue(undefined);
const mockAudioInstances: { src: string }[] = [];

beforeEach(() => {
  vi.useFakeTimers();
  mockPlay.mockClear();
  mockAudioInstances.length = 0;
  vi.stubGlobal(
    "Audio",
    class MockAudio {
      src: string;
      play = mockPlay;
      constructor(src: string) {
        this.src = src;
        mockAudioInstances.push(this);
      }
    },
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
  vi.restoreAllMocks();
  gameEvents.all.clear();
  mockResolvedTheme = "doom";
});

function makeEvent(overrides?: Partial<GameCompletedEvent>): GameCompletedEvent {
  return {
    context: {
      attackWins: true,
      chelem: Chelem.None,
      consecutiveLosses: 0,
      contract: Contract.Petite,
      isSelfCall: false,
      oudlers: 2,
      petitAuBout: Side.None,
      points: 45,
      previousScore: null,
      takerScore: 30,
    },
    cumulativeScores: [],
    previousCumulativeScores: [],
    ...overrides,
  };
}

describe("useThemeSounds", () => {
  it("plays nothing when theme has no config", () => {
    mockResolvedTheme = "light";
    renderHook(() => useThemeSounds());

    gameEvents.emit("game:completed", makeEvent());

    expect(mockPlay).not.toHaveBeenCalled();
  });

  it("plays pistol on basic victory", () => {
    renderHook(() => useThemeSounds());

    gameEvents.emit("game:completed", makeEvent({ context: { ...makeEvent().context, attackWins: true, takerScore: 30 } }));

    expect(mockAudioInstances).toHaveLength(1);
    expect(mockAudioInstances[0].src).toBe("/sounds/doom/pistol.wav");
  });

  it("plays shotgun on big victory (>= 200)", () => {
    renderHook(() => useThemeSounds());

    gameEvents.emit("game:completed", makeEvent({ context: { ...makeEvent().context, attackWins: true, takerScore: 200 } }));

    expect(mockAudioInstances).toHaveLength(1);
    expect(mockAudioInstances[0].src).toBe("/sounds/doom/shotgun.wav");
  });

  it("plays chainsaw on self-call victory", () => {
    renderHook(() => useThemeSounds());

    gameEvents.emit("game:completed", makeEvent({ context: { ...makeEvent().context, attackWins: true, isSelfCall: true } }));

    expect(mockAudioInstances).toHaveLength(1);
    expect(mockAudioInstances[0].src).toBe("/sounds/doom/chainsaw-up.wav");
  });

  it("plays player-umf on basic defeat", () => {
    renderHook(() => useThemeSounds());

    gameEvents.emit("game:completed", makeEvent({ context: { ...makeEvent().context, attackWins: false, takerScore: -30 } }));

    expect(mockAudioInstances).toHaveLength(1);
    expect(mockAudioInstances[0].src).toBe("/sounds/doom/player-umf.wav");
  });

  it("plays player-pain on big defeat (<= -200)", () => {
    renderHook(() => useThemeSounds());

    gameEvents.emit("game:completed", makeEvent({ context: { ...makeEvent().context, attackWins: false, takerScore: -200 } }));

    expect(mockAudioInstances).toHaveLength(1);
    expect(mockAudioInstances[0].src).toBe("/sounds/doom/player-pain.wav");
  });

  it("plays klaxon 3x when a player crosses ±1000", () => {
    renderHook(() => useThemeSounds());

    gameEvents.emit("game:completed", makeEvent({
      context: { ...makeEvent().context, attackWins: true, takerScore: 50 },
      cumulativeScores: [{ playerId: 1, playerName: "Alice", score: 1010 }],
      previousCumulativeScores: [{ playerId: 1, playerName: "Alice", score: 990 }],
    }));

    // First klaxon plays immediately
    expect(mockAudioInstances).toHaveLength(1);
    expect(mockAudioInstances[0].src).toBe("/sounds/doom/klaxon.wav");

    // Second klaxon after 300ms
    vi.advanceTimersByTime(300);
    expect(mockAudioInstances).toHaveLength(2);

    // Third klaxon after another 300ms
    vi.advanceTimersByTime(300);
    expect(mockAudioInstances).toHaveLength(3);
  });

  it("plays klaxon when a player crosses -1000", () => {
    renderHook(() => useThemeSounds());

    gameEvents.emit("game:completed", makeEvent({
      context: { ...makeEvent().context, attackWins: false, takerScore: -50 },
      cumulativeScores: [{ playerId: 1, playerName: "Alice", score: -1010 }],
      previousCumulativeScores: [{ playerId: 1, playerName: "Alice", score: -990 }],
    }));

    expect(mockAudioInstances[0].src).toBe("/sounds/doom/klaxon.wav");
  });

  it("exposes playActivation that plays the theme activation sound", () => {
    const { result } = renderHook(() => useThemeSounds());

    result.current.playActivation("doom");

    expect(mockAudioInstances).toHaveLength(1);
    expect(mockAudioInstances[0].src).toBe("/sounds/doom/door-open.wav");
  });

  it("playActivation does nothing for unknown theme", () => {
    const { result } = renderHook(() => useThemeSounds());

    result.current.playActivation("nonexistent");

    expect(mockAudioInstances).toHaveLength(0);
  });

  describe("halloween theme", () => {
    beforeEach(() => {
      mockResolvedTheme = "halloween";
    });

    it.each([0.25, 0.499])(
      "plays witch-laugh once on attack loss when Math.random() is %s",
      (randomValue) => {
        vi.spyOn(Math, "random").mockReturnValue(randomValue);
        renderHook(() => useThemeSounds());

        gameEvents.emit(
          "game:completed",
          makeEvent({ context: { ...makeEvent().context, attackWins: false, takerScore: -40 } }),
        );

        expect(mockAudioInstances).toHaveLength(1);
        expect(mockAudioInstances[0].src).toBe("/sounds/halloween/witch-laugh.wav");
        expect(mockPlay).toHaveBeenCalledTimes(1);
      },
    );

    it("does not play sound on attack loss when Math.random() reaches 0.5", () => {
      vi.spyOn(Math, "random").mockReturnValue(0.5);
      renderHook(() => useThemeSounds());

      gameEvents.emit(
        "game:completed",
        makeEvent({ context: { ...makeEvent().context, attackWins: false, takerScore: -40 } }),
      );

      expect(mockAudioInstances).toHaveLength(0);
      expect(mockPlay).not.toHaveBeenCalled();
    });

    it("does not play sound or call Math.random on attack win", () => {
      const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0);
      renderHook(() => useThemeSounds());

      gameEvents.emit(
        "game:completed",
        makeEvent({ context: { ...makeEvent().context, attackWins: true, takerScore: 40 } }),
      );

      expect(mockAudioInstances).toHaveLength(0);
      expect(mockPlay).not.toHaveBeenCalled();
      expect(randomSpy).not.toHaveBeenCalled();
    });

    it("playActivation does nothing for halloween (no activationSound)", () => {
      const { result } = renderHook(() => useThemeSounds());

      result.current.playActivation("halloween");

      expect(mockAudioInstances).toHaveLength(0);
      expect(mockPlay).not.toHaveBeenCalled();
    });
  });
});

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import * as useCheatCodeModule from "../hooks/useCheatCode";
import { getSeasonalDismissedKey, getSeasonYear } from "../hooks/useSeasonalTheme";
import { queryClient } from "../queryClient";
import { gameEvents, type GameCompletedEvent } from "../services/gameEvents";
import * as halloweenSeason from "../services/halloweenSeason";
import { Chelem, Contract, Side } from "../types/enums";

vi.mock("../services/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/api")>();
  return {
    ...actual,
    apiFetch: vi.fn().mockResolvedValue({ member: [], totalItems: 0 }),
  };
});

const mockPlay = vi.fn().mockResolvedValue(undefined);
const mockAudioInstances: { src: string }[] = [];

function makeGameCompletedEvent(
  contextOverrides?: Partial<GameCompletedEvent["context"]>,
): GameCompletedEvent {
  return {
    context: {
      attackWins: true,
      chelem: Chelem.None,
      consecutiveLosses: 0,
      contract: Contract.Garde,
      isSelfCall: false,
      oudlers: 2,
      petitAuBout: Side.None,
      points: 50,
      previousScore: null,
      takerScore: 40,
      ...contextOverrides,
    },
    cumulativeScores: [],
    previousCumulativeScores: [],
  };
}

describe("QueryClient", () => {
  it("configure staleTime à 30 secondes par défaut", () => {
    const defaults = queryClient.getDefaultOptions();
    expect(defaults.queries?.staleTime).toBe(30_000);
  });
});

describe("App theme & overlay integration", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 5, 15));
    localStorage.clear();
    document.documentElement.className = "";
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
    cleanup();
    gameEvents.all.clear();
    vi.clearAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    queryClient.clear();
  });

  it("does not register cheat-code listeners for themes with empty triggerNames such as halloween", () => {
    const cheatSpy = vi.spyOn(useCheatCodeModule, "useCheatCode");

    render(<App />);

    const registeredTriggerLists = cheatSpy.mock.calls.map(([triggers]) => triggers);
    expect(registeredTriggerLists).toHaveLength(2);
    expect(registeredTriggerLists).not.toContainEqual([]);
    expect(registeredTriggerLists).toContainEqual(["doomguy", "doom guy"]);
    expect(registeredTriggerLists).toContainEqual(["noel", "pere noel", "santa"]);
  });

  it("mounts WitchOverlay so game:completed triggers the flying witch during Halloween", () => {
    vi.spyOn(halloweenSeason, "isHalloweenPeriod").mockReturnValue(true);
    vi.spyOn(Math, "random").mockReturnValue(0);

    render(<App />);

    act(() => {
      gameEvents.emit("game:completed", makeGameCompletedEvent());
    });

    expect(screen.getByTestId("witch-overlay")).toBeInTheDocument();
  });

  it("mounts HalloweenAmbience with aria-hidden and pointer-events-none when theme is halloween", () => {
    localStorage.setItem("theme", "halloween");

    render(<App />);

    const ambience = screen.getByTestId("halloween-ambience");
    expect(ambience).toBeInTheDocument();
    expect(ambience).toHaveAttribute("aria-hidden", "true");
    expect(ambience).toHaveClass("pointer-events-none");
  });

  it.each(["light", "dark", "noel", "doom"])(
    "does not mount HalloweenAmbience when theme is %s even during isHalloweenPeriod",
    (theme) => {
      localStorage.setItem("theme", theme);
      localStorage.setItem(
        getSeasonalDismissedKey("halloween"),
        getSeasonYear(new Date(), "halloween"),
      );
      vi.spyOn(halloweenSeason, "isHalloweenPeriod").mockReturnValue(true);

      render(<App />);

      expect(screen.queryByTestId("halloween-ambience")).not.toBeInTheDocument();
    },
  );

  it("plays witch-laugh only once per game:completed event on attack loss under halloween", () => {
    localStorage.setItem("theme", "halloween");
    vi.spyOn(Math, "random").mockReturnValue(0.25);

    render(<App />);

    act(() => {
      gameEvents.emit(
        "game:completed",
        makeGameCompletedEvent({ attackWins: false, takerScore: -40 }),
      );
    });

    expect(mockAudioInstances).toHaveLength(1);
    expect(mockAudioInstances[0].src).toBe("/sounds/halloween/witch-laugh.wav");
    expect(mockPlay).toHaveBeenCalledTimes(1);
  });

  it("does not play sound on attack win under halloween", () => {
    localStorage.setItem("theme", "halloween");
    vi.spyOn(Math, "random").mockReturnValue(0.25);

    render(<App />);

    act(() => {
      gameEvents.emit(
        "game:completed",
        makeGameCompletedEvent({ attackWins: true, takerScore: 40 }),
      );
    });

    expect(mockAudioInstances).toHaveLength(0);
    expect(mockPlay).not.toHaveBeenCalled();
  });

  it("plays sound only once per game:completed event under doom (single useThemeSounds registration)", () => {
    localStorage.setItem("theme", "doom");

    render(<App />);

    act(() => {
      gameEvents.emit(
        "game:completed",
        makeGameCompletedEvent({ attackWins: true, takerScore: 40 }),
      );
    });

    expect(mockAudioInstances).toHaveLength(1);
    expect(mockAudioInstances[0].src).toBe("/sounds/doom/pistol.wav");
    expect(mockPlay).toHaveBeenCalledTimes(1);
  });

  it("plays theme activation sound once when a cheat code triggers ThemeCheatCodeHandler", () => {
    render(<App />);

    const searchInput = screen.getByPlaceholderText("Rechercher un joueur…");
    fireEvent.input(searchInput, { target: { value: "doomguy" } });

    expect(mockAudioInstances).toHaveLength(1);
    expect(mockAudioInstances[0].src).toBe("/sounds/doom/door-open.wav");
    expect(mockPlay).toHaveBeenCalledTimes(1);
  });
});

import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import * as useCheatCodeModule from "../hooks/useCheatCode";
import { queryClient } from "../queryClient";
import { gameEvents } from "../services/gameEvents";
import * as halloweenSeason from "../services/halloweenSeason";

vi.mock("../services/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/api")>();
  return {
    ...actual,
    apiFetch: vi.fn().mockResolvedValue({ member: [], totalItems: 0 }),
  };
});

describe("QueryClient", () => {
  it("configure staleTime à 30 secondes par défaut", () => {
    const defaults = queryClient.getDefaultOptions();
    expect(defaults.queries?.staleTime).toBe(30_000);
  });
});

describe("App theme & overlay integration", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
  });

  afterEach(() => {
    vi.restoreAllMocks();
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
      gameEvents.emit("game:completed", {
        context: {
          attackWins: true,
          chelem: "none",
          consecutiveLosses: 0,
          contract: "garde",
          isSelfCall: false,
          oudlers: 2,
          petitAuBout: "none",
          points: 50,
          previousScore: null,
          takerScore: 40,
        },
        cumulativeScores: [],
        previousCumulativeScores: [],
      });
    });

    expect(screen.getByTestId("witch-overlay")).toBeInTheDocument();
  });
});

import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import WitchOverlay, { WITCH_DURATION_MS } from "../../components/WitchOverlay";
import { gameEvents } from "../../services/gameEvents";

let mockResolvedTheme = "halloween";
let mockIsHalloweenPeriod = false;
let mockWitchChance = 0.15;

vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: mockResolvedTheme,
  }),
}));

vi.mock("../../services/halloweenSeason", () => ({
  getWitchChance: () => mockWitchChance,
  isHalloweenPeriod: () => mockIsHalloweenPeriod,
}));

const sampleGameCompletedPayload = {
  context: {
    attackWins: true,
    chelem: "none" as const,
    consecutiveLosses: 0,
    contract: "garde" as const,
    isSelfCall: false,
    oudlers: 2,
    petitAuBout: "none" as const,
    points: 50,
    previousScore: null,
    takerScore: 40,
  },
  cumulativeScores: [],
  previousCumulativeScores: [],
};

describe("WitchOverlay", () => {
  const audioSpy = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    mockResolvedTheme = "halloween";
    mockIsHalloweenPeriod = false;
    mockWitchChance = 0.15;
    audioSpy.mockClear();
    vi.stubGlobal("Audio", audioSpy);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("does not render initially before any game:completed event", () => {
    render(<WitchOverlay />);
    expect(screen.queryByTestId("witch-overlay")).not.toBeInTheDocument();
  });

  it("renders inline SVG flying witch with pointer-events-none, aria-hidden, and zero audio on game:completed when halloween theme is active", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.14);
    render(<WitchOverlay />);

    act(() => {
      gameEvents.emit("game:completed", sampleGameCompletedPayload);
    });

    const overlay = screen.getByTestId("witch-overlay");
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveAttribute("aria-hidden", "true");
    expect(overlay).toHaveClass("pointer-events-none");
    expect(overlay.querySelector("svg")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(audioSpy).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(WITCH_DURATION_MS - 1);
    });
    expect(screen.getByTestId("witch-overlay")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByTestId("witch-overlay")).not.toBeInTheDocument();
  });

  it("triggers when isHalloweenPeriod is true even if resolvedTheme is light", () => {
    mockResolvedTheme = "light";
    mockIsHalloweenPeriod = true;
    vi.spyOn(Math, "random").mockReturnValue(0.05);
    render(<WitchOverlay />);

    act(() => {
      gameEvents.emit("game:completed", sampleGameCompletedPayload);
    });

    expect(screen.getByTestId("witch-overlay")).toBeInTheDocument();
    expect(audioSpy).not.toHaveBeenCalled();
  });

  it("does not render when Math.random() is greater than or equal to getWitchChance()", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.15);
    render(<WitchOverlay />);

    act(() => {
      gameEvents.emit("game:completed", sampleGameCompletedPayload);
    });

    expect(screen.queryByTestId("witch-overlay")).not.toBeInTheDocument();
  });

  it("does not render outside Halloween theme and period even if Math.random() is 0", () => {
    mockResolvedTheme = "light";
    mockIsHalloweenPeriod = false;
    const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0);
    render(<WitchOverlay />);

    act(() => {
      gameEvents.emit("game:completed", sampleGameCompletedPayload);
    });

    expect(screen.queryByTestId("witch-overlay")).not.toBeInTheDocument();
    expect(randomSpy).not.toHaveBeenCalled();
  });

  it("ignores overlapping game:completed triggers while already animating", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.01);
    render(<WitchOverlay />);

    act(() => {
      gameEvents.emit("game:completed", sampleGameCompletedPayload);
    });
    expect(screen.getByTestId("witch-overlay")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    act(() => {
      gameEvents.emit("game:completed", sampleGameCompletedPayload);
    });
    expect(screen.getByTestId("witch-overlay")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(WITCH_DURATION_MS - 2000);
    });
    expect(screen.queryByTestId("witch-overlay")).not.toBeInTheDocument();
  });

  it("clears pending animation timeout cleanly on unmount", () => {
    const clearTimeoutSpy = vi.spyOn(globalThis, "clearTimeout");
    vi.spyOn(Math, "random").mockReturnValue(0.01);
    const { unmount } = render(<WitchOverlay />);

    act(() => {
      gameEvents.emit("game:completed", sampleGameCompletedPayload);
    });
    expect(screen.getByTestId("witch-overlay")).toBeInTheDocument();

    unmount();
    expect(clearTimeoutSpy).toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(WITCH_DURATION_MS);
    });
  });
});

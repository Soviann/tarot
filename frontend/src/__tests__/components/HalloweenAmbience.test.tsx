import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HalloweenAmbience from "../../components/HalloweenAmbience";

let mockIsHalloweenPeriod = false;
let mockResolvedTheme: string | undefined = "light";

vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: mockResolvedTheme,
  }),
}));

vi.mock("../../services/halloweenSeason", () => ({
  isHalloweenPeriod: () => mockIsHalloweenPeriod,
}));

describe("HalloweenAmbience", () => {
  beforeEach(() => {
    mockIsHalloweenPeriod = false;
    mockResolvedTheme = "light";
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it("renders fixed non-blocking ambient container with cobwebs, floating bats, and rising embers when theme is halloween", () => {
    mockResolvedTheme = "halloween";
    const randomSpy = vi.spyOn(Math, "random");

    render(<HalloweenAmbience />);

    const container = screen.getByTestId("halloween-ambience");
    expect(container).toBeInTheDocument();
    expect(container).toHaveAttribute("aria-hidden", "true");
    expect(container).toHaveClass("pointer-events-none", "fixed", "inset-0", "z-40", "overflow-hidden");

    const cobwebs = screen.getAllByTestId("halloween-cobweb");
    expect(cobwebs).toHaveLength(2);
    expect(cobwebs[0]).toHaveClass("left-0", "top-0", "opacity-20");
    expect(cobwebs[1]).toHaveClass("right-0", "top-0", "opacity-20");

    const bats = screen.getAllByTestId("halloween-bat");
    expect(bats.length).toBeGreaterThanOrEqual(4);
    expect(bats.length).toBeLessThanOrEqual(6);
    for (const bat of bats) {
      expect(bat.tagName.toLowerCase()).toBe("svg");
      expect(bat).toHaveClass("animate-halloween-bat-float");
    }

    const embers = screen.getAllByTestId("halloween-ember");
    expect(embers.length).toBeGreaterThanOrEqual(10);
    expect(embers.length).toBeLessThanOrEqual(14);
    for (const ember of embers) {
      expect(ember.tagName.toLowerCase()).toBe("span");
      expect(ember).toHaveClass("animate-halloween-ember-rise");
    }

    const svgs = container.querySelectorAll("svg");
    expect(svgs.length).toBeGreaterThanOrEqual(6);
    for (const svg of svgs) {
      expect(svg).toHaveAttribute("aria-hidden", "true");
      expect(svg).not.toHaveAttribute("role", "img");
    }
    expect(container.querySelectorAll("img")).toHaveLength(0);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(randomSpy).not.toHaveBeenCalled();
  });

  it.each([
    "light",
    "dark",
    "noel",
    "doom",
    undefined,
  ])("returns null when resolvedTheme is %s", (theme) => {
    mockResolvedTheme = theme;

    const { container } = render(<HalloweenAmbience />);

    expect(screen.queryByTestId("halloween-ambience")).not.toBeInTheDocument();
    expect(container).toBeEmptyDOMElement();
  });

  it("does not activate solely from isHalloweenPeriod() when resolvedTheme is not halloween", () => {
    mockResolvedTheme = "light";
    mockIsHalloweenPeriod = true;

    render(<HalloweenAmbience />);

    expect(screen.queryByTestId("halloween-ambience")).not.toBeInTheDocument();
  });

  it("mounts and unmounts cleanly as resolvedTheme transitions to and from halloween", () => {
    mockResolvedTheme = "light";
    const { rerender } = render(<HalloweenAmbience />);
    expect(screen.queryByTestId("halloween-ambience")).not.toBeInTheDocument();

    mockResolvedTheme = "halloween";
    rerender(<HalloweenAmbience />);
    expect(screen.getByTestId("halloween-ambience")).toBeInTheDocument();

    mockResolvedTheme = "dark";
    rerender(<HalloweenAmbience />);
    expect(screen.queryByTestId("halloween-ambience")).not.toBeInTheDocument();
  });
});

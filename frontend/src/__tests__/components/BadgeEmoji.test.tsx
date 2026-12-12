import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import BadgeEmoji, { HALLOWEEN_BADGE_VARIANTS, NOEL_BADGE_VARIANTS } from "../../components/BadgeEmoji";

let mockResolvedTheme = "light";

vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: mockResolvedTheme,
  }),
}));

const ALL_BADGE_TYPES = [
  "audacious",
  "catch_them_all",
  "centurion",
  "champion_streak",
  "close_call",
  "comfortable_10",
  "comfortable_20",
  "comfortable_30",
  "comfortable_40",
  "comfortable_50",
  "comeback",
  "destiny_hand",
  "first_chelem",
  "first_game",
  "friend_caller",
  "garde_contre_won",
  "kamikaze",
  "konami",
  "last_place",
  "losing_streak",
  "marathon",
  "night_owl",
  "no_net",
  "petit_malin",
  "regular",
  "rising_star",
  "self_caller",
  "social",
  "star_collector",
  "star_shower",
  "surprise_chelem",
  "three_outliers_loss",
  "triple_poignee",
  "wall",
  "zero_bout",
] as const;

describe("BadgeEmoji", () => {
  afterEach(() => {
    mockResolvedTheme = "light";
  });

  it("renders standard emoji when theme is light or dark", () => {
    mockResolvedTheme = "light";
    const { rerender } = render(<BadgeEmoji emoji="🎲" type="audacious" />);
    expect(screen.getByText("🎲")).toBeInTheDocument();

    mockResolvedTheme = "dark";
    rerender(<BadgeEmoji emoji="🎲" type="audacious" />);
    expect(screen.getByText("🎲")).toBeInTheDocument();
  });

  it("renders custom image icon for catch_them_all when theme is not seasonal", () => {
    mockResolvedTheme = "light";
    render(<BadgeEmoji emoji="⚾" type="catch_them_all" />);

    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("src", "/pokeball.png");
  });

  it("renders festive Christmas variant when theme is noel", () => {
    mockResolvedTheme = "noel";
    render(<BadgeEmoji emoji="🎲" type="audacious" />);

    expect(screen.getByText("🎁")).toBeInTheDocument();
  });

  it("renders festive Christmas variant for catch_them_all when theme is noel", () => {
    mockResolvedTheme = "noel";
    render(<BadgeEmoji emoji="⚾" type="catch_them_all" />);

    expect(screen.getByText("🎄")).toBeInTheDocument();
  });

  it("defines Halloween and Noel variants for all 35 BadgeType keys", () => {
    expect(Object.keys(HALLOWEEN_BADGE_VARIANTS).sort()).toEqual([...ALL_BADGE_TYPES].sort());
    expect(Object.keys(NOEL_BADGE_VARIANTS).sort()).toEqual([...ALL_BADGE_TYPES].sort());
  });

  it.each(ALL_BADGE_TYPES)("renders Halloween emoji variant for %s when theme is halloween", (type) => {
    mockResolvedTheme = "halloween";
    const fallbackEmoji = "🔹";
    render(<BadgeEmoji className="text-xl" emoji={fallbackEmoji} type={type} />);

    const expected = HALLOWEEN_BADGE_VARIANTS[type];
    expect(expected).toBeTruthy();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    const el = screen.getByText(expected);
    expect(el).toBeInTheDocument();
    expect(el).toHaveClass("text-xl");
  });

  it("overrides catch_them_all pokeball image during halloween and restores it on light and dark", () => {
    mockResolvedTheme = "halloween";
    const { rerender } = render(<BadgeEmoji emoji="⚾" type="catch_them_all" />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText(HALLOWEEN_BADGE_VARIANTS.catch_them_all)).toBeInTheDocument();

    mockResolvedTheme = "light";
    rerender(<BadgeEmoji emoji="⚾" type="catch_them_all" />);
    expect(screen.getByRole("img")).toHaveAttribute("src", "/pokeball.png");

    mockResolvedTheme = "dark";
    rerender(<BadgeEmoji emoji="⚾" type="catch_them_all" />);
    expect(screen.getByRole("img")).toHaveAttribute("src", "/pokeball.png");
  });

  it("restores standard emoji when switching from halloween back to light or dark", () => {
    mockResolvedTheme = "halloween";
    const { rerender } = render(<BadgeEmoji emoji="🎲" type="audacious" />);
    expect(screen.getByText(HALLOWEEN_BADGE_VARIANTS.audacious)).toBeInTheDocument();
    expect(screen.queryByText("🎲")).not.toBeInTheDocument();

    mockResolvedTheme = "dark";
    rerender(<BadgeEmoji emoji="🎲" type="audacious" />);
    expect(screen.getByText("🎲")).toBeInTheDocument();

    mockResolvedTheme = "light";
    rerender(<BadgeEmoji emoji="🎲" type="audacious" />);
    expect(screen.getByText("🎲")).toBeInTheDocument();
  });

  it("falls back to the provided emoji for empty or unknown badge types under halloween", () => {
    mockResolvedTheme = "halloween";
    const { rerender } = render(<BadgeEmoji emoji="❔" type="" />);
    expect(screen.getByText("❔")).toBeInTheDocument();

    rerender(<BadgeEmoji emoji="❔" type="unknown_badge" />);
    expect(screen.getByText("❔")).toBeInTheDocument();
  });
});

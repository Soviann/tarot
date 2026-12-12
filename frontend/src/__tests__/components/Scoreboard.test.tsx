import { fireEvent, screen } from "@testing-library/react";
import Scoreboard from "../../components/Scoreboard";
import { renderWithProviders } from "../test-utils";

vi.mock("react-countup", () => ({
  default: ({ end, formattingFn }: { end: number; formattingFn?: (n: number) => string }) =>
    formattingFn ? formattingFn(end) : String(end),
}));

const players = [
  { id: 1, name: "Alice" },
  { id: 2, name: "Bob" },
  { id: 3, name: "Charlie" },
  { id: 4, name: "Diana" },
  { id: 5, name: "Eve" },
];

describe("Scoreboard", () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
  });

  it("renders all player names", () => {
    renderWithProviders(
      <Scoreboard cumulativeScores={[]} players={players} />,
    );

    for (const player of players) {
      expect(screen.getByText(player.name)).toBeInTheDocument();
    }
  });

  it("renders player avatars", () => {
    renderWithProviders(
      <Scoreboard cumulativeScores={[]} players={players} />,
    );

    const avatars = screen.getAllByRole("img");
    expect(avatars).toHaveLength(5);
  });

  it("renders cumulative scores with correct colors", () => {
    const cumulativeScores = [
      { playerId: 1, playerName: "Alice", score: 120 },
      { playerId: 2, playerName: "Bob", score: -30 },
      { playerId: 3, playerName: "Charlie", score: 0 },
    ];

    renderWithProviders(
      <Scoreboard cumulativeScores={cumulativeScores} players={players} />,
    );

    expect(screen.getByText("+120")).toBeInTheDocument();
    expect(screen.getByText("-30")).toBeInTheDocument();
    // Players with 0 or no score should show 0
    const zeros = screen.getAllByText("0");
    expect(zeros.length).toBe(3); // Charlie (0), Diana (no entry), Eve (no entry)
  });

  it("shows 0 for players with no score entry", () => {
    renderWithProviders(
      <Scoreboard cumulativeScores={[]} players={players} />,
    );

    const zeros = screen.getAllByText("0");
    expect(zeros.length).toBe(5);
  });

  it("renders dealer badge as clickable button when onDealerChange provided", () => {
    const onDealerChange = vi.fn();

    renderWithProviders(
      <Scoreboard
        cumulativeScores={[]}
        currentDealerId={1}
        onDealerChange={onDealerChange}
        players={players}
      />,
    );

    const dealerButton = screen.getByRole("button", { name: "Changer le donneur" });
    expect(dealerButton).toBeInTheDocument();
    fireEvent.click(dealerButton);
    expect(onDealerChange).toHaveBeenCalledTimes(1);
  });

  it("renders dealer badge as non-interactive span when no onDealerChange", () => {
    renderWithProviders(
      <Scoreboard
        cumulativeScores={[]}
        currentDealerId={1}
        players={players}
      />,
    );

    expect(screen.queryByRole("button", { name: "Changer le donneur" })).not.toBeInTheDocument();
    // The dealer badge should still be visible (as a span with title)
    expect(screen.getByTitle("Donneur")).toBeInTheDocument();
  });

  it("negates scores when isScoreInverted is true", () => {
    const cumulativeScores = [
      { playerId: 1, playerName: "Alice", score: 120 },
      { playerId: 2, playerName: "Bob", score: -30 },
      { playerId: 3, playerName: "Charlie", score: 0 },
    ];

    renderWithProviders(
      <Scoreboard
        cumulativeScores={cumulativeScores}
        isScoreInverted
        players={players}
      />,
    );

    // Positive becomes negative and vice versa
    expect(screen.getByText("-120")).toBeInTheDocument();
    expect(screen.getByText("+30")).toBeInTheDocument();
  });

  it("shows inverted indicator when isScoreInverted is true", () => {
    renderWithProviders(
      <Scoreboard
        cumulativeScores={[]}
        isScoreInverted
        players={players}
      />,
    );

    expect(screen.getByTitle("Classement inversé")).toBeInTheDocument();
  });

  it("does not show inverted indicator when isScoreInverted is false", () => {
    renderWithProviders(
      <Scoreboard
        cumulativeScores={[]}
        players={players}
      />,
    );

    expect(screen.queryByTitle("Classement inversé")).not.toBeInTheDocument();
  });

  describe("themed rendering guards", () => {
    const starEvents = [
      {
        createdAt: "2026-10-31T20:00:00+00:00",
        id: 1,
        player: { color: null, id: 1, name: "Alice" },
      },
    ];

    it("renders witch-hat dealer img while keeping initials avatars and SVG star icons in halloween theme", () => {
      localStorage.setItem("theme", "halloween");
      const { container } = renderWithProviders(
        <Scoreboard
          cumulativeScores={[]}
          currentDealerId={1}
          onAddStar={vi.fn()}
          onDealerChange={vi.fn()}
          players={players}
          starEvents={starEvents}
        />,
      );

      const imgs = container.querySelectorAll("img");
      expect(imgs).toHaveLength(1);
      expect(screen.getAllByRole("img")).toHaveLength(5);

      const dealerButton = screen.getByRole("button", { name: "Changer le donneur" });
      const dealerImg = dealerButton.querySelector("img");
      expect(dealerImg).toHaveAttribute("src", "/images/halloween/witch-hat.svg");
      expect(dealerImg).toHaveAttribute("alt", "");
      expect(dealerImg).toHaveClass("size-5", "rounded-full");
      expect(dealerButton.querySelector("svg")).toBeNull();

      const starButton = screen.getByRole("button", { name: "Ajouter une étoile à Alice" });
      expect(starButton.querySelectorAll("svg")).toHaveLength(3);
      expect(starButton.querySelector("img")).toBeNull();
    });

    it("renders witch-hat dealer img on non-interactive dealer badge in halloween theme when onDealerChange is omitted", () => {
      localStorage.setItem("theme", "halloween");
      renderWithProviders(
        <Scoreboard
          cumulativeScores={[]}
          currentDealerId={1}
          players={players}
        />,
      );

      const dealerBadge = screen.getByTitle("Donneur");
      const dealerImg = dealerBadge.querySelector("img");
      expect(dealerImg).toHaveAttribute("src", "/images/halloween/witch-hat.svg");
      expect(dealerImg).toHaveAttribute("alt", "");
      expect(dealerImg).toHaveClass("size-5", "rounded-full");
      expect(dealerBadge.querySelector("svg")).toBeNull();
    });

    it("renders no img tags when currentDealerId is omitted in halloween theme", () => {
      localStorage.setItem("theme", "halloween");
      const { container } = renderWithProviders(
        <Scoreboard
          cumulativeScores={[]}
          onAddStar={vi.fn()}
          players={players}
          starEvents={starEvents}
        />,
      );

      expect(container.querySelectorAll("img")).toHaveLength(0);
      expect(screen.getAllByRole("img")).toHaveLength(5);
    });

    it("renders santa-hat dealer img without broken avatar or star img tags in noel theme", () => {
      localStorage.setItem("theme", "noel");
      const { container } = renderWithProviders(
        <Scoreboard
          cumulativeScores={[]}
          currentDealerId={1}
          onAddStar={vi.fn()}
          onDealerChange={vi.fn()}
          players={players}
          starEvents={starEvents}
        />,
      );

      const imgs = container.querySelectorAll("img");
      expect(imgs).toHaveLength(1);
      expect(imgs[0]).toHaveAttribute("src", "/images/noel/santa-hat.png");

      const starButton = screen.getByRole("button", { name: "Ajouter une étoile à Alice" });
      expect(starButton.querySelectorAll("svg")).toHaveLength(3);
      expect(starButton.querySelector("img")).toBeNull();
    });

    it("renders custom avatar, dealer, and star images when theme defines them (doom)", () => {
      localStorage.setItem("theme", "doom");
      const { container } = renderWithProviders(
        <Scoreboard
          cumulativeScores={[]}
          currentDealerId={1}
          onAddStar={vi.fn()}
          onDealerChange={vi.fn()}
          players={players}
          starEvents={starEvents}
        />,
      );

      const dealerButton = screen.getByRole("button", { name: "Changer le donneur" });
      expect(dealerButton.querySelector("img")).toHaveAttribute(
        "src",
        "/images/doom/doomguy-face-512.png",
      );

      const starButton = screen.getByRole("button", { name: "Ajouter une étoile à Alice" });
      expect(starButton.querySelectorAll("img")).toHaveLength(3);
      // 5 avatars + 1 dealer + (5 players * 3 stars) = 21 images
      expect(container.querySelectorAll("img")).toHaveLength(21);
    });
  });
});

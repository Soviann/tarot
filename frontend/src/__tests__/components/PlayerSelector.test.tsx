import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PlayerSelector from "../../components/PlayerSelector";
import * as useCreatePlayerModule from "../../hooks/useCreatePlayer";
import * as usePlayersModule from "../../hooks/usePlayers";
import { renderWithProviders } from "../test-utils";

vi.mock("../../hooks/usePlayers");
vi.mock("../../hooks/useCreatePlayer");

const mockPlayers = [
  { active: true, createdAt: "2025-01-15T10:00:00+00:00", id: 1, name: "Alice" },
  { active: true, createdAt: "2025-01-16T10:00:00+00:00", id: 2, name: "Bob" },
  { active: true, createdAt: "2025-01-17T10:00:00+00:00", id: 3, name: "Charlie" },
  { active: true, createdAt: "2025-01-18T10:00:00+00:00", id: 4, name: "Diana" },
  { active: true, createdAt: "2025-01-19T10:00:00+00:00", id: 5, name: "Eve" },
  { active: true, createdAt: "2025-01-20T10:00:00+00:00", id: 6, name: "Frank" },
];

function setupMocks(overrides?: {
  createPlayer?: Partial<ReturnType<typeof useCreatePlayerModule.useCreatePlayer>>;
  usePlayers?: Partial<ReturnType<typeof usePlayersModule.usePlayers>>;
}) {
  const mutate = vi.fn();
  const reset = vi.fn();

  vi.mocked(usePlayersModule.usePlayers).mockReturnValue({
    data: mockPlayers,
    dataUpdatedAt: 0,
    error: null,
    errorUpdateCount: 0,
    errorUpdatedAt: 0,
    failureCount: 0,
    failureReason: null,
    fetchStatus: "idle",
    isError: false,
    isFetched: true,
    isFetchedAfterMount: true,
    isFetching: false,
    isInitialLoading: false,
    isLoading: false,
    isLoadingError: false,
    isPaused: false,
    isPending: false,
    isPlaceholderData: false,
    isRefetchError: false,
    isRefetching: false,
    isStale: false,
    isSuccess: true,
    players: mockPlayers,
    promise: Promise.resolve(mockPlayers),
    refetch: vi.fn(),
    status: "success",
    ...overrides?.usePlayers,
  } as unknown as ReturnType<typeof usePlayersModule.usePlayers>);

  vi.mocked(useCreatePlayerModule.useCreatePlayer).mockReturnValue({
    context: undefined,
    data: undefined,
    error: null,
    failureCount: 0,
    failureReason: null,
    isError: false,
    isIdle: true,
    isPaused: false,
    isPending: false,
    isSuccess: false,
    mutate,
    mutateAsync: vi.fn(),
    reset,
    status: "idle",
    submittedAt: 0,
    variables: undefined,
    ...overrides?.createPlayer,
  } as unknown as ReturnType<typeof useCreatePlayerModule.useCreatePlayer>);

  return { mutate, reset };
}

async function searchFor(text: string) {
  const searchInput = screen.getByPlaceholderText("Rechercher un joueur…");
  await userEvent.type(searchInput, text);
  await waitFor(() => {
    expect(usePlayersModule.usePlayers).toHaveBeenCalledWith(text);
  });
}

describe("PlayerSelector", () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
    vi.clearAllMocks();
  });

  it("does not render player list without search", () => {
    setupMocks();
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[]} />,
    );

    expect(screen.queryByText("Alice")).not.toBeInTheDocument();
    expect(screen.queryByText("Bob")).not.toBeInTheDocument();
  });

  it("renders player list when searching", async () => {
    setupMocks();
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[]} />,
    );

    await searchFor("a");

    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getByText("Frank")).toBeInTheDocument();
  });

  it("displays selection count", () => {
    setupMocks();
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[1, 2]} />,
    );

    expect(screen.getByText("2/5 joueurs sélectionnés")).toBeInTheDocument();
  });

  it("calls onSelectionChange when a player is clicked to select", async () => {
    setupMocks();
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[]} />,
    );

    await searchFor("a");
    await userEvent.click(screen.getByText("Alice"));

    expect(onChange).toHaveBeenCalledWith([1]);
  });

  it("calls onSelectionChange when a player is clicked to deselect", async () => {
    setupMocks();
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[1, 2]} />,
    );

    await searchFor("a");

    // Click Alice in the player list (not the chip) — get all "Alice" texts, the last one is in the list
    const allAlice = screen.getAllByText("Alice");
    await userEvent.click(allAlice[allAlice.length - 1]);

    expect(onChange).toHaveBeenCalledWith([2]);
  });

  it("disables unselected players when 5 are already selected", async () => {
    setupMocks();
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector
        onSelectionChange={onChange}
        selectedPlayerIds={[1, 2, 3, 4, 5]}
      />,
    );

    await searchFor("a");

    // Frank (id=6, last option) should be disabled
    const options = screen.getAllByRole("option");
    const frankOption = options[options.length - 1];
    expect(frankOption).toHaveAttribute("aria-disabled", "true");
  });

  it("allows deselecting when 5 are selected", async () => {
    setupMocks();
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector
        onSelectionChange={onChange}
        selectedPlayerIds={[1, 2, 3, 4, 5]}
      />,
    );

    await searchFor("a");

    // Click Alice in the player list (not the chip)
    const allAlice = screen.getAllByText("Alice");
    await userEvent.click(allAlice[allAlice.length - 1]);

    expect(onChange).toHaveBeenCalledWith([2, 3, 4, 5]);
  });

  it("shows selected player chips", () => {
    setupMocks();
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[1, 3]} />,
    );

    // Should have avatars for selected players in chips area
    const chipArea = screen.getByTestId("selected-chips");
    expect(chipArea).toBeInTheDocument();
  });

  it("deselects player when chip is clicked", async () => {
    setupMocks();
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[1, 2]} />,
    );

    const chipArea = screen.getByTestId("selected-chips");
    const removeButtons = chipArea.querySelectorAll("button");
    // Click the first chip (Alice)
    await userEvent.click(removeButtons[0]);

    expect(onChange).toHaveBeenCalledWith([2]);
  });

  it("passes search term to usePlayers", async () => {
    setupMocks();
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[]} />,
    );

    const searchInput = screen.getByPlaceholderText("Rechercher un joueur…");
    await userEvent.type(searchInput, "ali");

    await waitFor(() => {
      expect(usePlayersModule.usePlayers).toHaveBeenCalledWith("ali");
    });
  });

  it("shows create player button when searching", async () => {
    setupMocks();
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[]} />,
    );

    await searchFor("a");

    expect(
      screen.getByRole("button", { name: "Ajouter un joueur" }),
    ).toBeInTheDocument();
  });

  it("opens modal when create button is clicked", async () => {
    setupMocks();
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[]} />,
    );

    await searchFor("a");
    await userEvent.click(
      screen.getByRole("button", { name: "Ajouter un joueur" }),
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Nom du joueur")).toBeInTheDocument();
  });

  it("pre-fills new player name with search text", async () => {
    setupMocks();
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[]} />,
    );

    const searchInput = screen.getByPlaceholderText("Rechercher un joueur…");
    await userEvent.type(searchInput, "Nico");

    // Wait for debounced search to propagate
    await waitFor(() => {
      expect(usePlayersModule.usePlayers).toHaveBeenCalledWith("Nico");
    });

    await userEvent.click(
      screen.getByRole("button", { name: "Ajouter un joueur" }),
    );

    expect(screen.getByPlaceholderText("Nom du joueur")).toHaveValue("Nico");
  });

  it("shows loading state when searching", async () => {
    setupMocks({
      usePlayers: { isPending: true, players: [] },
    });
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[]} />,
    );

    await searchFor("a");

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("hides inactive players from selection list", async () => {
    const playersWithInactive = [
      { active: true, createdAt: "2025-01-15T10:00:00+00:00", id: 1, name: "Alice" },
      { active: false, createdAt: "2025-01-16T10:00:00+00:00", id: 2, name: "Bob" },
      { active: true, createdAt: "2025-01-17T10:00:00+00:00", id: 3, name: "Charlie" },
    ];
    setupMocks({
      usePlayers: { data: playersWithInactive, players: playersWithInactive },
    });
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[]} />,
    );

    await searchFor("a");

    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Charlie")).toBeInTheDocument();
    expect(screen.queryByText("Bob")).not.toBeInTheDocument();
  });

  describe("keyboard navigation", () => {
    it("highlights first player on ArrowDown", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[]} />,
      );

      await searchFor("a");
      await userEvent.keyboard("{ArrowDown}");

      const input = screen.getByRole("combobox");
      expect(input).toHaveAttribute("aria-activedescendant", "player-option-1");
    });

    it("highlights second player on ArrowDown twice", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[]} />,
      );

      await searchFor("a");
      await userEvent.keyboard("{ArrowDown}{ArrowDown}");

      const input = screen.getByRole("combobox");
      expect(input).toHaveAttribute("aria-activedescendant", "player-option-2");
    });

    it("moves up with ArrowUp", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[]} />,
      );

      await searchFor("a");
      await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowUp}");

      const input = screen.getByRole("combobox");
      expect(input).toHaveAttribute("aria-activedescendant", "player-option-1");
    });

    it("does not go above first item", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[]} />,
      );

      await searchFor("a");
      await userEvent.keyboard("{ArrowDown}{ArrowUp}{ArrowUp}");

      const input = screen.getByRole("combobox");
      expect(input).toHaveAttribute("aria-activedescendant", "player-option-1");
    });

    it("does not go below last item", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[]} />,
      );

      await searchFor("a");
      // Press down 10 times (more than 6 players)
      for (let i = 0; i < 10; i++) {
        await userEvent.keyboard("{ArrowDown}");
      }

      const input = screen.getByRole("combobox");
      // Last player is Frank (id=6)
      expect(input).toHaveAttribute("aria-activedescendant", "player-option-6");
    });

    it("resets highlight when search changes", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[]} />,
      );

      await searchFor("a");
      await userEvent.keyboard("{ArrowDown}");
      const input = screen.getByRole("combobox");
      expect(input).toHaveAttribute("aria-activedescendant", "player-option-1");

      // Type more to change search
      await userEvent.type(input, "l");
      await waitFor(() => {
        expect(usePlayersModule.usePlayers).toHaveBeenCalledWith("al");
      });

      // Highlight should be reset — no activedescendant
      expect(input).not.toHaveAttribute("aria-activedescendant");
    });

    it("sets aria-selected on actually selected options", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[1, 3]} />,
      );

      await searchFor("a");

      const options = screen.getAllByRole("option");
      // Alice (id=1) and Charlie (id=3) are selected
      expect(options[0]).toHaveAttribute("aria-selected", "true"); // Alice
      expect(options[1]).toHaveAttribute("aria-selected", "false"); // Bob
      expect(options[2]).toHaveAttribute("aria-selected", "true"); // Charlie
    });

    it("has ARIA listbox role on the list", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[]} />,
      );

      await searchFor("a");

      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });

    it("has ARIA option role on each player item", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[]} />,
      );

      await searchFor("a");

      expect(screen.getAllByRole("option")).toHaveLength(6);
    });

    it("sets aria-expanded on combobox input", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[]} />,
      );

      const input = screen.getByRole("combobox");
      expect(input).toHaveAttribute("aria-expanded", "false");

      await searchFor("a");
      expect(input).toHaveAttribute("aria-expanded", "true");
    });

    it("selects highlighted player on Enter", async () => {
      setupMocks();
      const onChange = vi.fn();
      renderWithProviders(
        <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[]} />,
      );

      await searchFor("a");
      await userEvent.keyboard("{ArrowDown}{Enter}");

      expect(onChange).toHaveBeenCalledWith([1]); // Alice id=1
    });

    it("selects unique result on Enter without highlight", async () => {
      const singlePlayer = [
        { active: true, createdAt: "2025-01-15T10:00:00+00:00", id: 1, name: "Alice" },
      ];
      setupMocks({
        usePlayers: { data: singlePlayer, players: singlePlayer },
      });
      const onChange = vi.fn();
      renderWithProviders(
        <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[]} />,
      );

      await searchFor("alice");
      await userEvent.keyboard("{Enter}");

      expect(onChange).toHaveBeenCalledWith([1]);
    });

    it("does nothing on Enter without highlight and multiple results", async () => {
      setupMocks();
      const onChange = vi.fn();
      renderWithProviders(
        <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[]} />,
      );

      await searchFor("a");
      await userEvent.keyboard("{Enter}");

      expect(onChange).not.toHaveBeenCalled();
    });

    it("does nothing on Enter when highlighted player is disabled", async () => {
      setupMocks();
      const onChange = vi.fn();
      renderWithProviders(
        <PlayerSelector
          onSelectionChange={onChange}
          selectedPlayerIds={[1, 2, 3, 4, 5]}
        />,
      );

      await searchFor("a");
      // Navigate to Frank (id=6) — index 5 (6th player, unselected → disabled)
      for (let i = 0; i < 6; i++) {
        await userEvent.keyboard("{ArrowDown}");
      }
      await userEvent.keyboard("{Enter}");

      expect(onChange).not.toHaveBeenCalled();
    });

    it("clears search on Escape", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[]} />,
      );

      await searchFor("a");
      expect(screen.getByText("Alice")).toBeInTheDocument();

      await userEvent.keyboard("{Escape}");

      await waitFor(() => {
        expect(screen.queryByText("Alice")).not.toBeInTheDocument();
      });
    });
  });

  describe("dropdown overlay and focus", () => {
    it("renders results in a dropdown container above the input", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[]} />,
      );

      await searchFor("a");

      const dropdown = screen.getByTestId("player-dropdown");
      expect(dropdown).toBeInTheDocument();
      expect(dropdown.querySelector('[role="listbox"]')).toBeInTheDocument();
    });

    it("keeps focus on search input after selecting a player", async () => {
      setupMocks();
      const onChange = vi.fn();
      renderWithProviders(
        <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[]} />,
      );

      await searchFor("a");
      const input = screen.getByRole("combobox");

      await userEvent.click(screen.getByText("Alice"));

      expect(onChange).toHaveBeenCalledWith([1]);
      expect(input).toHaveFocus();
    });

    it("shows create player button only when search is active", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[]} />,
      );

      // Not visible before search
      expect(
        screen.queryByRole("button", { name: "Ajouter un joueur" }),
      ).not.toBeInTheDocument();

      await searchFor("a");

      // Visible during search
      expect(
        screen.getByRole("button", { name: "Ajouter un joueur" }),
      ).toBeInTheDocument();
    });

    it("shows create player button inside the dropdown", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[]} />,
      );

      await searchFor("a");

      const dropdown = screen.getByTestId("player-dropdown");
      const createButton = dropdown.querySelector(
        'button[aria-label="Ajouter un joueur"]',
      );
      expect(createButton).toBeInTheDocument();
    });
  });

  it("sorts dropdown by priorityPlayerIds first then alphabetically", async () => {
    setupMocks();
    renderWithProviders(
      <PlayerSelector
        onSelectionChange={vi.fn()}
        priorityPlayerIds={[3, 1]}
        selectedPlayerIds={[]}
      />,
    );

    await searchFor("a");

    const options = screen.getAllByRole("option");
    // Priority: Charlie (3), Alice (1), then rest alphabetically: Bob, Diana, Eve, Frank
    expect(options[0]).toHaveTextContent("Charlie");
    expect(options[1]).toHaveTextContent("Alice");
    expect(options[2]).toHaveTextContent("Bob");
    expect(options[3]).toHaveTextContent("Diana");
    expect(options[4]).toHaveTextContent("Eve");
    expect(options[5]).toHaveTextContent("Frank");
  });

  it("shows inactive player in chips if already selected", () => {
    const playersWithInactive = [
      { active: true, createdAt: "2025-01-15T10:00:00+00:00", id: 1, name: "Alice" },
      { active: false, createdAt: "2025-01-16T10:00:00+00:00", id: 2, name: "Bob" },
      { active: true, createdAt: "2025-01-17T10:00:00+00:00", id: 3, name: "Charlie" },
    ];
    setupMocks({
      usePlayers: { data: playersWithInactive, players: playersWithInactive },
    });
    const onChange = vi.fn();
    renderWithProviders(
      <PlayerSelector onSelectionChange={onChange} selectedPlayerIds={[2]} />,
    );

    // Bob should appear in chips (selected) but not in the list
    const chipArea = screen.getByTestId("selected-chips");
    expect(chipArea).toHaveTextContent("Bob");
  });

  describe("theme contrast and avatar guards", () => {
    it("uses dark-safe and halloween-safe classes on selected and highlighted options instead of light accent-50/accent-100", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[1]} />,
      );

      await searchFor("a");
      await userEvent.keyboard("{ArrowDown}{ArrowDown}");

      const options = screen.getAllByRole("option");
      const selectedOption = options[0];
      const highlightedOption = options[1];

      expect(selectedOption).toHaveClass(
        "bg-accent-500/15",
        "ring-2",
        "ring-accent-500",
        "dark:ring-accent-300",
        "halloween:ring-accent-300",
      );
      expect(selectedOption).not.toHaveClass("bg-accent-50");

      expect(highlightedOption).toHaveClass("bg-surface-tertiary");
      expect(highlightedOption).not.toHaveClass("bg-accent-100");
    });

    it("includes halloween hover accent class on Nouveau joueur button", async () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[]} />,
      );

      await searchFor("a");

      const createButton = screen.getByRole("button", { name: "Ajouter un joueur" });
      expect(createButton).toHaveClass(
        "dark:hover:text-accent-300",
        "halloween:hover:text-accent-300",
      );
    });

    it("uses dark-safe and halloween-safe classes on selected player chips", () => {
      setupMocks();
      renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[1]} />,
      );

      const chipArea = screen.getByTestId("selected-chips");
      const chipButton = chipArea.querySelector("button");
      expect(chipButton).toHaveClass(
        "dark:bg-accent-900/60",
        "dark:text-accent-200",
        "dark:ring-1",
        "dark:ring-accent-400/50",
        "dark:hover:bg-accent-800/70",
        "halloween:bg-accent-900/60",
        "halloween:text-accent-200",
        "halloween:ring-1",
        "halloween:ring-accent-400/50",
        "halloween:hover:bg-accent-800/70",
      );
    });

    it("renders standard initials avatars without broken images when halloween theme is active", async () => {
      localStorage.setItem("theme", "halloween");
      setupMocks();
      const { container } = renderWithProviders(
        <PlayerSelector onSelectionChange={vi.fn()} selectedPlayerIds={[1]} />,
      );

      await searchFor("a");

      expect(container.querySelectorAll("img")).toHaveLength(0);
      expect(screen.getAllByRole("img", { name: "Alice" }).length).toBeGreaterThanOrEqual(1);
    });
  });
});

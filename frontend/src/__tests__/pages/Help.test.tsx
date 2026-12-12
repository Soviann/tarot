import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HALLOWEEN_BADGE_VARIANTS, NOEL_BADGE_VARIANTS } from "../../components/BadgeEmoji";
import Help, { BADGE_CATEGORIES } from "../../pages/Help";
import { renderWithProviders } from "../test-utils";

const EXPECTED_BADGES = [
  // Progression (4)
  { category: "Progression", description: "Jouer sa première donne", emoji: "🎮", label: "Première donne", type: "first_game" },
  { category: "Progression", description: "Jouer 100 donnes", emoji: "💯", label: "Centurion", type: "centurion" },
  { category: "Progression", description: "Jouer 10 sessions", emoji: "🔟", label: "Habitué", type: "regular" },
  { category: "Progression", description: "Obtenir tous les autres badges", emoji: "⚾", label: "Attrapez-les tous", type: "catch_them_all" },
  // Performance (18)
  { category: "Performance", description: "5 victoires consécutives comme preneur", emoji: "🔥", label: "Inarrêtable", type: "champion_streak" },
  { category: "Performance", description: "Réussir un Chelem annoncé", emoji: "👑", label: "Premier Chelem", type: "first_chelem" },
  { category: "Performance", description: "Tenter une Garde Contre", emoji: "⚔️", label: "Kamikaze", type: "kamikaze" },
  { category: "Performance", description: "Réussir une Garde Sans", emoji: "🎯", label: "Sans filet", type: "no_net" },
  { category: "Performance", description: "Réussir 5 Petits au bout", emoji: "🃏", label: "Petit malin", type: "petit_malin" },
  { category: "Performance", description: "10 victoires en défense d'affilée", emoji: "🛡️", label: "Muraille", type: "wall" },
  { category: "Performance", description: "Tenter un chelem annoncé", emoji: "🎲", label: "Audacieux", type: "audacious" },
  { category: "Performance", description: "Réussir une garde contre", emoji: "🏆", label: "Garde contre réussie", type: "garde_contre_won" },
  { category: "Performance", description: "Réussir un chelem non annoncé", emoji: "🎩", label: "Chelem surprise", type: "surprise_chelem" },
  { category: "Performance", description: "Déclarer une poignée triple", emoji: "🤲", label: "Poignée triple", type: "triple_poignee" },
  { category: "Performance", description: "Gagner avec 0 bout", emoji: "🎯", label: "Zéro bout", type: "zero_bout" },
  { category: "Performance", description: "Gagner en s'appelant soi-même", emoji: "🤙", label: "Auto-appel", type: "self_caller" },
  { category: "Performance", description: "Gagner à +10 points du contrat", emoji: "💪", label: "Confortable +10", type: "comfortable_10" },
  { category: "Performance", description: "Gagner à +20 points du contrat", emoji: "🦾", label: "Confortable +20", type: "comfortable_20" },
  { category: "Performance", description: "Gagner à +30 points du contrat", emoji: "🔥", label: "Confortable +30", type: "comfortable_30" },
  { category: "Performance", description: "Gagner à +40 points du contrat", emoji: "🌋", label: "Confortable +40", type: "comfortable_40" },
  { category: "Performance", description: "Gagner à +50 points du contrat", emoji: "☀️", label: "Confortable +50", type: "comfortable_50" },
  { category: "Performance", description: "Remporter une donne avec exactement 0 points de marge", emoji: "⚖️", label: "Main du destin", type: "destiny_hand" },
  // Fun (9)
  { category: "Fun", description: "Remonter de dernier à premier en une session", emoji: "📈", label: "Comeback", type: "comeback" },
  { category: "Fun", description: "Finir dernier 5 fois", emoji: "💀", label: "Lanterne rouge", type: "last_place" },
  { category: "Fun", description: "Recevoir 10 étoiles", emoji: "⭐", label: "Collectionneur d'étoiles", type: "star_collector" },
  { category: "Fun", description: "Perdre à moins de 2 points du contrat", emoji: "😓", label: "Si près du but", type: "close_call" },
  { category: "Fun", description: "Perdre avec 3 bouts", emoji: "🤦", label: "3 bouts pour rien", type: "three_outliers_loss" },
  { category: "Fun", description: "5 défaites consécutives comme preneur", emoji: "📉", label: "Série noire", type: "losing_streak" },
  { category: "Fun", description: "Recevoir 20 étoiles", emoji: "🌟", label: "Étoile montante", type: "rising_star" },
  { category: "Fun", description: "3 étoiles en moins de 2 heures", emoji: "☄️", label: "Pluie d'étoiles", type: "star_shower" },
  { category: "Fun", description: "???", emoji: "🕹️", label: "???", type: "konami" },
  // Social (4)
  { category: "Social", description: "Appeler le même partenaire 5 fois de suite", emoji: "📞", label: "Appel à un ami", type: "friend_caller" },
  { category: "Social", description: "Jouer une session de plus de 3 heures", emoji: "⏰", label: "Marathon", type: "marathon" },
  { category: "Social", description: "Jouer une donne après minuit", emoji: "🌙", label: "Noctambule", type: "night_owl" },
  { category: "Social", description: "Jouer avec 10 joueurs différents", emoji: "👥", label: "Sociable", type: "social" },
] as const;

async function expandBadgesPanel() {
  const user = userEvent.setup();
  renderWithProviders(<Help />);

  const badgesButton = screen.getByRole("button", { name: /Badges/ });
  await user.click(badgesButton);

  return document.getElementById(badgesButton.getAttribute("aria-controls")!)!;
}

describe("Help", () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
  });

  it("renders the page title", () => {
    renderWithProviders(<Help />);

    expect(
      screen.getByRole("heading", { level: 1, name: /aide/i }),
    ).toBeInTheDocument();
  });

  it("always shows the Installation section", () => {
    renderWithProviders(<Help />);

    expect(screen.getByText(/Progressive Web App/)).toBeInTheDocument();
  });

  it("renders all accordion section headings", () => {
    renderWithProviders(<Help />);

    const sectionNames = [
      "Concepts clés",
      "Gestion des joueurs",
      "Démarrer une session",
      "Écran de session",
      "Saisir une donne",
      "Consulter les statistiques",
      "Système d'étoiles",
      "Classement ELO",
      "Badges",
      "Utilisation sur Smart TV",
      "Thème sombre",
      "Règles de calcul des scores",
    ];

    for (const name of sectionNames) {
      expect(
        screen.getByRole("button", { name: new RegExp(name) }),
      ).toBeInTheDocument();
    }
  });

  it("accordion sections are collapsed by default", () => {
    renderWithProviders(<Help />);

    const conceptsButton = screen.getByRole("button", {
      name: /Concepts clés/,
    });
    expect(conceptsButton).toHaveAttribute("aria-expanded", "false");
  });

  it("expands an accordion section on click", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Help />);

    const conceptsButton = screen.getByRole("button", {
      name: /Concepts clés/,
    });
    await user.click(conceptsButton);

    expect(conceptsButton).toHaveAttribute("aria-expanded", "true");
    const panel = document.getElementById(
      conceptsButton.getAttribute("aria-controls")!,
    );
    expect(panel).not.toHaveAttribute("hidden");
  });

  it("collapses an expanded section on second click", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Help />);

    const conceptsButton = screen.getByRole("button", {
      name: /Concepts clés/,
    });
    await user.click(conceptsButton);
    expect(conceptsButton).toHaveAttribute("aria-expanded", "true");

    await user.click(conceptsButton);
    expect(conceptsButton).toHaveAttribute("aria-expanded", "false");
  });

  it("defines non-empty BadgeType keys for all 35 badges across the 4 categories", () => {
    expect(
      BADGE_CATEGORIES.map(({ badges, category }) => ({
        category,
        count: badges.length,
      })),
    ).toEqual([
      { category: "Progression", count: 4 },
      { category: "Performance", count: 18 },
      { category: "Fun", count: 9 },
      { category: "Social", count: 4 },
    ]);

    const entries = BADGE_CATEGORIES.flatMap(({ badges, category }) =>
      badges.map((badge) => ({ ...badge, category })),
    );

    expect(entries).toHaveLength(35);
    for (const entry of entries) {
      expect(entry.type).toBeTruthy();
    }

    const types = entries.map((entry) => entry.type);
    expect(new Set(types).size).toBe(35);
    expect([...types].sort()).toEqual(Object.keys(HALLOWEEN_BADGE_VARIANTS).sort());
    expect([...types].sort()).toEqual(Object.keys(NOEL_BADGE_VARIANTS).sort());
    expect(entries).toEqual([...EXPECTED_BADGES]);
  });

  it.each(["light", "dark"] as const)(
    "displays all 35 badges with standard emojis and pokeball icon in %s theme",
    async (theme) => {
      localStorage.setItem("theme", theme);
      const panel = await expandBadgesPanel();

      const imgs = within(panel).getAllByRole("img");
      expect(imgs).toHaveLength(1);
      expect(imgs[0]).toHaveAttribute("src", "/pokeball.png");
      expect(imgs[0]).toHaveAttribute("alt", "⚾");

      expect(within(panel).queryByText("🎃")).not.toBeInTheDocument();
      expect(within(panel).queryByText("🎄")).not.toBeInTheDocument();

      for (const badge of EXPECTED_BADGES) {
        const labelEl = within(panel).getAllByText(badge.label)[0];
        const row = labelEl.parentElement!.parentElement!;

        expect(within(row).getAllByText(badge.description).length).toBeGreaterThanOrEqual(1);
        if (badge.type === "catch_them_all") {
          expect(row.firstElementChild?.tagName).toBe("IMG");
          expect(row.firstElementChild).toHaveAttribute("src", "/pokeball.png");
        } else {
          expect(row.firstElementChild?.tagName).toBe("SPAN");
          expect(row.firstElementChild?.textContent).toBe(badge.emoji);
        }
      }
    },
  );

  it("displays all 35 HALLOWEEN_BADGE_VARIANTS emojis and no pokeball image under halloween theme", async () => {
    localStorage.setItem("theme", "halloween");
    const panel = await expandBadgesPanel();

    expect(within(panel).queryAllByRole("img")).toHaveLength(0);
    expect(within(panel).queryByText("🎮")).not.toBeInTheDocument();
    expect(within(panel).queryByText("🔥")).not.toBeInTheDocument();
    expect(within(panel).queryByText("🎯")).not.toBeInTheDocument();
    expect(within(panel).queryByText("🕹️")).not.toBeInTheDocument();
    expect(within(panel).queryByText("⚾")).not.toBeInTheDocument();

    for (const badge of EXPECTED_BADGES) {
      const labelEl = within(panel).getAllByText(badge.label)[0];
      const row = labelEl.parentElement!.parentElement!;

      expect(within(row).getAllByText(badge.description).length).toBeGreaterThanOrEqual(1);
      expect(row.firstElementChild?.tagName).toBe("SPAN");
      expect(row.firstElementChild?.textContent).toBe(HALLOWEEN_BADGE_VARIANTS[badge.type]);
    }
  });

  it("displays all 35 NOEL_BADGE_VARIANTS emojis and no pokeball image under noel theme", async () => {
    localStorage.setItem("theme", "noel");
    const panel = await expandBadgesPanel();

    expect(within(panel).queryAllByRole("img")).toHaveLength(0);
    expect(within(panel).queryByText("🎮")).not.toBeInTheDocument();
    expect(within(panel).queryByText("🎲")).not.toBeInTheDocument();
    expect(within(panel).queryByText("🌙")).not.toBeInTheDocument();
    expect(within(panel).queryByText("⚾")).not.toBeInTheDocument();

    for (const badge of EXPECTED_BADGES) {
      const labelEl = within(panel).getAllByText(badge.label)[0];
      const row = labelEl.parentElement!.parentElement!;

      expect(within(row).getAllByText(badge.description).length).toBeGreaterThanOrEqual(1);
      expect(row.firstElementChild?.tagName).toBe("SPAN");
      expect(row.firstElementChild?.textContent).toBe(NOEL_BADGE_VARIANTS[badge.type]);
    }
  });

  it("groups badges by category", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Help />);

    const badgesButton = screen.getByRole("button", { name: /Badges/ });
    await user.click(badgesButton);

    expect(screen.getByText("Progression")).toBeInTheDocument();
    expect(screen.getByText("Performance")).toBeInTheDocument();
    expect(screen.getByText("Fun")).toBeInTheDocument();
    expect(screen.getByText("Social")).toBeInTheDocument();
  });

  it("renders a link to the GitHub repository", () => {
    renderWithProviders(<Help />);

    const link = screen.getByRole("link", { name: /github/i });
    expect(link).toHaveAttribute(
      "href",
      "https://github.com/Soviann/tarot",
    );
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("renders a back link to home", () => {
    renderWithProviders(<Help />);

    const backLink = screen.getByRole("link", { name: /retour/i });
    expect(backLink).toHaveAttribute("href", "/");
  });
});

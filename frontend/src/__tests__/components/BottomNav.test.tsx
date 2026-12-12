import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "next-themes";
import { MemoryRouter } from "react-router-dom";
import BottomNav from "../../components/BottomNav";
import { CUSTOM_THEME_NAMES } from "../../services/themeRegistry";
import { renderWithProviders } from "../test-utils";

describe("BottomNav", () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
  });

  it("renders four navigation links", () => {
    renderWithProviders(<BottomNav />);

    expect(screen.getByRole("link", { name: /accueil/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /stats/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /groupes/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /joueurs/i })).toBeInTheDocument();
  });

  it("renders SVG icons instead of emojis", () => {
    renderWithProviders(<BottomNav />);

    const nav = screen.getByRole("navigation");
    const svgs = nav.querySelectorAll("svg");
    expect(svgs).toHaveLength(4);
  });

  it("has correct href for each link", () => {
    renderWithProviders(<BottomNav />);

    expect(screen.getByRole("link", { name: /accueil/i })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: /stats/i })).toHaveAttribute("href", "/stats");
    expect(screen.getByRole("link", { name: /groupes/i })).toHaveAttribute("href", "/groups");
    expect(screen.getByRole("link", { name: /joueurs/i })).toHaveAttribute("href", "/players");
  });

  it("highlights the active link with font-semibold and its own colored top border", () => {
    renderWithProviders(<BottomNav />);

    const homeLink = screen.getByRole("link", { name: /accueil/i });
    expect(homeLink.className).toMatch(/font-semibold/);
    expect(homeLink.className).toMatch(/border-blue-500/);
    expect(homeLink.className).toMatch(/text-blue-500/);
  });

  it("uses transparent top border on inactive links", () => {
    renderWithProviders(<BottomNav />);

    const statsLink = screen.getByRole("link", { name: /stats/i });
    expect(statsLink.className).toMatch(/border-transparent/);
    expect(statsLink.className).toMatch(/text-text-secondary/);
  });

  it.each([
    ["/", /accueil/i, "halloween:border-orange-400", "halloween:text-orange-400"],
    ["/stats", /stats/i, "halloween:border-lime-400", "halloween:text-lime-400"],
    ["/groups", /groupes/i, "halloween:border-purple-400", "halloween:text-purple-400"],
    ["/players", /joueurs/i, "halloween:border-amber-400", "halloween:text-amber-400"],
  ])(
    "applies Halloween active classes for route %s",
    (route, namePattern, expectedBorder, expectedText) => {
      render(
        <ThemeProvider
          attribute="class"
          defaultTheme="halloween"
          enableSystem={false}
          themes={["light", "dark", ...CUSTOM_THEME_NAMES]}
        >
          <MemoryRouter initialEntries={[route]}>
            <BottomNav />
          </MemoryRouter>
        </ThemeProvider>,
      );

      const activeLink = screen.getByRole("link", { name: namePattern });
      expect(activeLink).toHaveClass("font-semibold", expectedBorder, expectedText);

      const otherLinks = screen
        .getAllByRole("link")
        .filter((link) => link !== activeLink);
      for (const link of otherLinks) {
        expect(link).toHaveClass("border-transparent", "text-text-secondary");
        expect(link).not.toHaveClass(expectedBorder, expectedText);
      }
    },
  );
});

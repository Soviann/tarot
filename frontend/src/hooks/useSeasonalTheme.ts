import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { isChristmasPeriod } from "../services/christmasSeason";
import { isHalloweenPeriod } from "../services/halloweenSeason";

export type SeasonalTheme = "halloween" | "noel";

interface SeasonalDefinition {
  isActive: (now: Date) => boolean;
  theme: SeasonalTheme;
}

const SEASONAL_THEMES: readonly SeasonalDefinition[] = [
  { isActive: isHalloweenPeriod, theme: "halloween" },
  { isActive: isChristmasPeriod, theme: "noel" },
];

function buildSeasonalStorageKey(kind: "applied" | "dismissed", theme: string): string {
  if (!theme.trim()) {
    throw new Error("Seasonal theme name must not be empty");
  }
  return `seasonal_theme_${kind}_${theme}`;
}

export function getSeasonalAppliedKey(theme: string): string {
  return buildSeasonalStorageKey("applied", theme);
}

export function getSeasonalDismissedKey(theme: string): string {
  return buildSeasonalStorageKey("dismissed", theme);
}

export function getSeasonYear(now: Date = new Date(), theme: string = "noel"): string {
  if (Number.isNaN(now.getTime())) {
    throw new RangeError("Invalid date");
  }
  // If in January, the Christmas season started in previous year (e.g. Jan 2027 is 2026 season)
  if (theme === "noel" && now.getMonth() === 0) {
    return String(now.getFullYear() - 1);
  }
  return String(now.getFullYear());
}

export function useSeasonalTheme(now: Date = new Date()): void {
  const { resolvedTheme, setTheme, theme } = useTheme();
  const initialChecked = useRef(false);

  useEffect(() => {
    if (initialChecked.current) return;
    initialChecked.current = true;

    if (Number.isNaN(now.getTime())) return;

    let activatedTheme: SeasonalTheme | null = null;

    for (const season of SEASONAL_THEMES) {
      if (!season.isActive(now)) continue;

      const seasonYear = getSeasonYear(now, season.theme);
      const appliedYear = localStorage.getItem(getSeasonalAppliedKey(season.theme));
      const dismissedYear = localStorage.getItem(getSeasonalDismissedKey(season.theme));

      // If this season has not been dismissed by the user and not yet applied
      if (dismissedYear !== seasonYear && appliedYear !== seasonYear) {
        setTheme(season.theme);
        localStorage.setItem(getSeasonalAppliedKey(season.theme), seasonYear);
        activatedTheme = season.theme;
        break;
      }
    }

    for (const season of SEASONAL_THEMES) {
      if (season.isActive(now)) continue;

      const appliedKey = getSeasonalAppliedKey(season.theme);
      const appliedYear = localStorage.getItem(appliedKey);

      if (appliedYear && (theme === season.theme || resolvedTheme === season.theme)) {
        localStorage.removeItem(appliedKey);
        if (!activatedTheme) {
          setTheme("system");
        }
      }
    }
  }, [now, resolvedTheme, setTheme, theme]);
}

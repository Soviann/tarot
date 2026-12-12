import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getSeasonalAppliedKey,
  getSeasonalDismissedKey,
  getSeasonYear,
  useSeasonalTheme,
} from "../../hooks/useSeasonalTheme";

const mockSetTheme = vi.fn();
let mockTheme = "light";
let mockResolvedTheme = "light";

vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: mockResolvedTheme,
    setTheme: mockSetTheme,
    theme: mockTheme,
  }),
}));

describe("useSeasonalTheme", () => {
  beforeEach(() => {
    localStorage.clear();
    mockSetTheme.mockClear();
    mockTheme = "light";
    mockResolvedTheme = "light";
  });

  describe("storage key helpers", () => {
    it("returns independent applied and dismissed keys per theme", () => {
      expect(getSeasonalAppliedKey("halloween")).toBe("seasonal_theme_applied_halloween");
      expect(getSeasonalAppliedKey("noel")).toBe("seasonal_theme_applied_noel");
      expect(getSeasonalDismissedKey("halloween")).toBe("seasonal_theme_dismissed_halloween");
      expect(getSeasonalDismissedKey("noel")).toBe("seasonal_theme_dismissed_noel");
    });

    it("throws when theme name is empty or whitespace", () => {
      expect(() => getSeasonalAppliedKey("")).toThrow();
      expect(() => getSeasonalAppliedKey("   ")).toThrow();
      expect(() => getSeasonalDismissedKey("")).toThrow();
      expect(() => getSeasonalDismissedKey("   ")).toThrow();
    });
  });

  describe("getSeasonYear", () => {
    it("groups December and January under the same season year for noel", () => {
      expect(getSeasonYear(new Date(2026, 11, 25))).toBe("2026");
      expect(getSeasonYear(new Date(2027, 0, 1))).toBe("2026");
      expect(getSeasonYear(new Date(2026, 11, 25), "noel")).toBe("2026");
      expect(getSeasonYear(new Date(2027, 0, 1), "noel")).toBe("2026");
    });

    it("uses calendar year for halloween including across January boundary", () => {
      expect(getSeasonYear(new Date(2026, 9, 25), "halloween")).toBe("2026");
      expect(getSeasonYear(new Date(2026, 10, 2), "halloween")).toBe("2026");
      expect(getSeasonYear(new Date(2027, 0, 1), "halloween")).toBe("2027");
    });

    it("throws RangeError for an invalid Date", () => {
      expect(() => getSeasonYear(new Date(Number.NaN), "halloween")).toThrow(RangeError);
      expect(() => getSeasonYear(new Date(Number.NaN), "noel")).toThrow(RangeError);
    });
  });

  describe("Halloween auto-activation and reversion", () => {
    it("activates halloween automatically during Oct 25 to Nov 2 if not dismissed or applied", () => {
      renderHook(() => useSeasonalTheme(new Date(2026, 9, 31, 20, 0, 0)));

      expect(mockSetTheme).toHaveBeenCalledTimes(1);
      expect(mockSetTheme).toHaveBeenCalledWith("halloween");
      expect(localStorage.getItem(getSeasonalAppliedKey("halloween"))).toBe("2026");
      expect(localStorage.getItem(getSeasonalAppliedKey("noel"))).toBeNull();
    });

    it.each([
      ["Oct 25 start boundary", new Date(2026, 9, 25, 0, 0, 0)],
      ["Nov 2 end boundary", new Date(2026, 10, 2, 23, 59, 59)],
    ])("activates halloween on %s", (_label, date) => {
      renderHook(() => useSeasonalTheme(date));

      expect(mockSetTheme).toHaveBeenCalledWith("halloween");
      expect(localStorage.getItem(getSeasonalAppliedKey("halloween"))).toBe("2026");
    });

    it.each([
      ["Oct 24 before period", new Date(2026, 9, 24, 23, 59, 59)],
      ["Nov 3 after period", new Date(2026, 10, 3, 0, 0, 0)],
    ])("does not activate halloween on %s", (_label, date) => {
      renderHook(() => useSeasonalTheme(date));

      expect(mockSetTheme).not.toHaveBeenCalled();
      expect(localStorage.getItem(getSeasonalAppliedKey("halloween"))).toBeNull();
    });

    it("does not activate halloween if already applied for this season", () => {
      localStorage.setItem(getSeasonalAppliedKey("halloween"), "2026");
      renderHook(() => useSeasonalTheme(new Date(2026, 9, 28)));

      expect(mockSetTheme).not.toHaveBeenCalled();
    });

    it("does not activate halloween if dismissed by user for this season", () => {
      localStorage.setItem(getSeasonalDismissedKey("halloween"), "2026");
      renderHook(() => useSeasonalTheme(new Date(2026, 9, 28)));

      expect(mockSetTheme).not.toHaveBeenCalled();
      expect(localStorage.getItem(getSeasonalAppliedKey("halloween"))).toBeNull();
    });

    it("activates halloween in a new year even if applied or dismissed in previous year", () => {
      localStorage.setItem(getSeasonalAppliedKey("halloween"), "2025");
      localStorage.setItem(getSeasonalDismissedKey("halloween"), "2025");
      renderHook(() => useSeasonalTheme(new Date(2026, 9, 25)));

      expect(mockSetTheme).toHaveBeenCalledWith("halloween");
      expect(localStorage.getItem(getSeasonalAppliedKey("halloween"))).toBe("2026");
    });

    it("reverts halloween theme to system outside season if auto-applied", () => {
      localStorage.setItem(getSeasonalAppliedKey("halloween"), "2026");
      mockTheme = "halloween";
      mockResolvedTheme = "halloween";
      renderHook(() => useSeasonalTheme(new Date(2026, 10, 3, 0, 0, 0)));

      expect(mockSetTheme).toHaveBeenCalledWith("system");
      expect(localStorage.getItem(getSeasonalAppliedKey("halloween"))).toBeNull();
    });

    it("reverts halloween when theme is system and resolvedTheme is halloween", () => {
      localStorage.setItem(getSeasonalAppliedKey("halloween"), "2026");
      mockTheme = "system";
      mockResolvedTheme = "halloween";
      renderHook(() => useSeasonalTheme(new Date(2026, 10, 10)));

      expect(mockSetTheme).toHaveBeenCalledWith("system");
      expect(localStorage.getItem(getSeasonalAppliedKey("halloween"))).toBeNull();
    });

    it("does not revert halloween outside season when no appliedKey exists", () => {
      mockTheme = "halloween";
      mockResolvedTheme = "halloween";
      renderHook(() => useSeasonalTheme(new Date(2026, 10, 10)));

      expect(mockSetTheme).not.toHaveBeenCalled();
    });
  });

  describe("Christmas auto-activation and reversion", () => {
    it("activates noel theme automatically when in Christmas period if not dismissed or applied", () => {
      renderHook(() => useSeasonalTheme(new Date(2026, 11, 20)));

      expect(mockSetTheme).toHaveBeenCalledWith("noel");
      expect(localStorage.getItem(getSeasonalAppliedKey("noel"))).toBe("2026");
    });

    it("does not activate noel theme if already applied for this season", () => {
      localStorage.setItem(getSeasonalAppliedKey("noel"), "2026");
      renderHook(() => useSeasonalTheme(new Date(2027, 0, 1)));

      expect(mockSetTheme).not.toHaveBeenCalled();
    });

    it("does not activate noel theme if dismissed by user for this season", () => {
      localStorage.setItem(getSeasonalDismissedKey("noel"), "2026");
      renderHook(() => useSeasonalTheme(new Date(2026, 11, 20)));

      expect(mockSetTheme).not.toHaveBeenCalled();
    });

    it("reverts noel theme to system outside season if auto-applied", () => {
      localStorage.setItem(getSeasonalAppliedKey("noel"), "2026");
      mockTheme = "noel";
      mockResolvedTheme = "noel";
      renderHook(() => useSeasonalTheme(new Date(2027, 0, 15)));

      expect(mockSetTheme).toHaveBeenCalledWith("system");
      expect(localStorage.getItem(getSeasonalAppliedKey("noel"))).toBeNull();
    });

    it("does not revert noel outside season when no appliedKey exists", () => {
      mockTheme = "noel";
      mockResolvedTheme = "noel";
      renderHook(() => useSeasonalTheme(new Date(2027, 0, 15)));

      expect(mockSetTheme).not.toHaveBeenCalled();
    });
  });

  describe("multi-season isolation and transitions", () => {
    it("does not let Halloween applied or dismissed keys block Christmas activation", () => {
      localStorage.setItem(getSeasonalAppliedKey("halloween"), "2026");
      localStorage.setItem(getSeasonalDismissedKey("halloween"), "2026");
      renderHook(() => useSeasonalTheme(new Date(2026, 11, 20)));

      expect(mockSetTheme).toHaveBeenCalledWith("noel");
      expect(localStorage.getItem(getSeasonalAppliedKey("noel"))).toBe("2026");
      expect(localStorage.getItem(getSeasonalDismissedKey("halloween"))).toBe("2026");
    });

    it("does not let Christmas dismissed key block Halloween activation", () => {
      localStorage.setItem(getSeasonalDismissedKey("noel"), "2026");
      renderHook(() => useSeasonalTheme(new Date(2026, 9, 30)));

      expect(mockSetTheme).toHaveBeenCalledWith("halloween");
      expect(localStorage.getItem(getSeasonalAppliedKey("halloween"))).toBe("2026");
      expect(localStorage.getItem(getSeasonalDismissedKey("noel"))).toBe("2026");
    });

    it("cleans stale appliedKey without reverting to system when another season activates in the same pass", () => {
      localStorage.setItem(getSeasonalAppliedKey("halloween"), "2026");
      mockTheme = "halloween";
      mockResolvedTheme = "halloween";
      renderHook(() => useSeasonalTheme(new Date(2026, 11, 20)));

      expect(mockSetTheme).toHaveBeenCalledTimes(1);
      expect(mockSetTheme).toHaveBeenCalledWith("noel");
      expect(localStorage.getItem(getSeasonalAppliedKey("halloween"))).toBeNull();
      expect(localStorage.getItem(getSeasonalAppliedKey("noel"))).toBe("2026");
    });

    it("reverts stale appliedKey to system when the newly active season was dismissed", () => {
      localStorage.setItem(getSeasonalAppliedKey("halloween"), "2026");
      localStorage.setItem(getSeasonalDismissedKey("noel"), "2026");
      mockTheme = "halloween";
      mockResolvedTheme = "halloween";
      renderHook(() => useSeasonalTheme(new Date(2026, 11, 20)));

      expect(mockSetTheme).toHaveBeenCalledTimes(1);
      expect(mockSetTheme).toHaveBeenCalledWith("system");
      expect(localStorage.getItem(getSeasonalAppliedKey("halloween"))).toBeNull();
    });

    it("handles an invalid Date safely without throwing or mutating theme", () => {
      expect(() => renderHook(() => useSeasonalTheme(new Date(Number.NaN)))).not.toThrow();
      expect(mockSetTheme).not.toHaveBeenCalled();
      expect(localStorage.length).toBe(0);
    });
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BASE_WITCH_CHANCE,
  getWitchChance,
  isHalloweenPeriod,
} from "../../services/halloweenSeason";

describe("halloweenSeason", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  describe("isHalloweenPeriod", () => {
    it("returns false before October 25th", () => {
      expect(isHalloweenPeriod(new Date(2026, 9, 24, 23, 59, 59))).toBe(false);
      expect(isHalloweenPeriod(new Date(2026, 9, 1))).toBe(false);
      expect(isHalloweenPeriod(new Date(2026, 8, 25))).toBe(false);
    });

    it("returns true on October 25th at 00:00:00 (start of period)", () => {
      expect(isHalloweenPeriod(new Date(2026, 9, 25, 0, 0, 0))).toBe(true);
    });

    it("returns true between October 25th and October 31st", () => {
      expect(isHalloweenPeriod(new Date(2026, 9, 28, 12, 0, 0))).toBe(true);
      expect(isHalloweenPeriod(new Date(2026, 9, 31, 20, 0, 0))).toBe(true);
      expect(isHalloweenPeriod(new Date(2026, 9, 31, 23, 59, 59))).toBe(true);
    });

    it("returns true on November 1st and November 2nd inclusive", () => {
      expect(isHalloweenPeriod(new Date(2026, 10, 1, 0, 0, 0))).toBe(true);
      expect(isHalloweenPeriod(new Date(2026, 10, 2, 23, 59, 59))).toBe(true);
    });

    it("returns false on November 3rd and later", () => {
      expect(isHalloweenPeriod(new Date(2026, 10, 3, 0, 0, 0))).toBe(false);
      expect(isHalloweenPeriod(new Date(2026, 10, 15))).toBe(false);
      expect(isHalloweenPeriod(new Date(2026, 11, 25))).toBe(false);
      expect(isHalloweenPeriod(new Date(2027, 0, 1))).toBe(false);
    });

    it("uses current local Date when called with no argument", () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 9, 31, 20, 0, 0));
      expect(isHalloweenPeriod()).toBe(true);

      vi.setSystemTime(new Date(2026, 10, 3, 0, 0, 0));
      expect(isHalloweenPeriod()).toBe(false);
    });

    it("returns false for an invalid Date", () => {
      expect(isHalloweenPeriod(new Date(Number.NaN))).toBe(false);
    });
  });

  describe("getWitchChance", () => {
    it("returns BASE_WITCH_CHANCE (0.15)", () => {
      expect(BASE_WITCH_CHANCE).toBe(0.15);
      expect(getWitchChance()).toBe(0.15);
    });
  });
});

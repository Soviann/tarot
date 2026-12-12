import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CUSTOM_THEME_NAMES,
  CUSTOM_THEMES,
  getThemeConfig,
  HALLOWEEN_SOUNDS,
  halloweenSelectSound,
  WITCH_LAUGH_CHANCE,
} from "../../services/themeRegistry";
import type { GameCompletedEvent } from "../../services/gameEvents";
import { Chelem, Contract, Side } from "../../types/enums";

function makeCompletedEvent(attackWins: boolean): GameCompletedEvent {
  return {
    context: {
      attackWins,
      chelem: Chelem.None,
      consecutiveLosses: 0,
      contract: Contract.Garde,
      isSelfCall: false,
      oudlers: 2,
      petitAuBout: Side.None,
      points: attackWins ? 50 : 30,
      previousScore: null,
      takerScore: attackWins ? 40 : -40,
    },
    cumulativeScores: [],
    previousCumulativeScores: [],
  };
}

describe("themeRegistry", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns doom config for 'doom' theme", () => {
    const config = getThemeConfig("doom");

    expect(config).toBeDefined();
    expect(config?.name).toBe("doom");
    expect(config?.triggerNames).toEqual(["doomguy", "doom guy"]);
    expect(config?.starIcons.length).toBeGreaterThan(0);
    expect(config?.avatars.icons.length).toBeGreaterThan(0);
  });

  it("returns undefined for standard or unknown themes", () => {
    expect(getThemeConfig("light")).toBeUndefined();
    expect(getThemeConfig("dark")).toBeUndefined();
    expect(getThemeConfig("system")).toBeUndefined();
    expect(getThemeConfig("unknown")).toBeUndefined();
    expect(getThemeConfig("")).toBeUndefined();
  });

  it("returns undefined when called with no argument", () => {
    expect(getThemeConfig()).toBeUndefined();
    expect(getThemeConfig(undefined)).toBeUndefined();
  });

  it("CUSTOM_THEME_NAMES matches CUSTOM_THEMES keys and includes halloween", () => {
    expect(CUSTOM_THEME_NAMES).toEqual(Object.keys(CUSTOM_THEMES));
    expect(CUSTOM_THEME_NAMES).toContain("halloween");
  });

  it("doom selectSound returns a sound for a basic victory", () => {
    const config = getThemeConfig("doom");
    const sound = config?.selectSound({
      context: {
        attackWins: true,
        chelem: "none",
        consecutiveLosses: 0,
        contract: "petite",
        isSelfCall: false,
        oudlers: 2,
        petitAuBout: "none",
        points: 45,
        previousScore: null,
        takerScore: 30,
      },
      cumulativeScores: [],
      previousCumulativeScores: [],
    });

    expect(sound).toEqual({ src: "/sounds/doom/pistol.wav" });
  });

  it("returns noel config for 'noel' theme", () => {
    const config = getThemeConfig("noel");

    expect(config).toBeDefined();
    expect(config?.name).toBe("noel");
    expect(config?.triggerNames).toEqual(["noel", "pere noel", "santa"]);
    expect(config?.logo).toBe("/images/noel/santa-hat.png");
    expect(config?.dealerIcon).toBe("/images/noel/santa-hat.png");
  });

  it("noel selectSound returns victory sound on attack win and null otherwise", () => {
    const config = getThemeConfig("noel");
    const winSound = config?.selectSound({
      context: {
        attackWins: true,
        chelem: "none",
        consecutiveLosses: 0,
        contract: "garde",
        isSelfCall: false,
        oudlers: 2,
        petitAuBout: "none",
        points: 50,
        previousScore: null,
        takerScore: 40,
      },
      cumulativeScores: [],
      previousCumulativeScores: [],
    });
    expect(winSound).toEqual({ src: "/sounds/noel/christmas-victory.mp3" });

    const lossSound = config?.selectSound({
      context: {
        attackWins: false,
        chelem: "none",
        consecutiveLosses: 0,
        contract: "garde",
        isSelfCall: false,
        oudlers: 2,
        petitAuBout: "none",
        points: 30,
        previousScore: null,
        takerScore: -40,
      },
      cumulativeScores: [],
      previousCumulativeScores: [],
    });
    expect(lossSound).toBeNull();
  });

  it("returns halloween config for 'halloween' theme with witch-hat dealerIcon", () => {
    const config = getThemeConfig("halloween");

    expect(config).toBeDefined();
    expect(config).toMatchObject({
      activationSound: "",
      avatars: {
        icons: [],
        initialsPosition: "inside",
      },
      dealerIcon: "/images/halloween/witch-hat.svg",
      logo: "",
      name: "halloween",
      normalizeText: false,
      selectSound: halloweenSelectSound,
      sonnerTheme: "dark",
      splashImage: "",
      starIcons: [],
      toastMessage: "",
      toastStyle: {},
      triggerNames: [],
    });
    expect(HALLOWEEN_SOUNDS.witchLaugh).toBe("/sounds/halloween/witch-laugh.wav");
    expect(WITCH_LAUGH_CHANCE).toBe(0.5);
  });

  it("halloween selectSound returns null without calling Math.random when attackWins is true", () => {
    const config = getThemeConfig("halloween");
    const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0);

    const sound = config?.selectSound(makeCompletedEvent(true));

    expect(sound).toBeNull();
    expect(randomSpy).not.toHaveBeenCalled();
  });

  it.each([0, 0.499])(
    "halloween selectSound returns witch-laugh when attackWins is false and Math.random() is %s",
    (randomValue) => {
      const config = getThemeConfig("halloween");
      vi.spyOn(Math, "random").mockReturnValue(randomValue);

      const sound = config?.selectSound(makeCompletedEvent(false));

      expect(sound).toEqual({ src: "/sounds/halloween/witch-laugh.wav" });
    },
  );

  it.each([0.5, 0.999])(
    "halloween selectSound returns null when attackWins is false and Math.random() is %s",
    (randomValue) => {
      const config = getThemeConfig("halloween");
      vi.spyOn(Math, "random").mockReturnValue(randomValue);

      const sound = config?.selectSound(makeCompletedEvent(false));

      expect(sound).toBeNull();
    },
  );
});

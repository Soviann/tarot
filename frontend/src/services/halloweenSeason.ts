const NOVEMBER = 10; // 0-indexed
const OCTOBER = 9; // 0-indexed

export const BASE_WITCH_CHANCE = 0.15;

/**
 * Returns true if the given date is in the Halloween period:
 * from October 25th (00:00) to November 2nd (23:59:59) inclusive.
 */
export function isHalloweenPeriod(now: Date = new Date()): boolean {
  const month = now.getMonth();
  const day = now.getDate();

  if (month === OCTOBER && day >= 25) {
    return true;
  }

  if (month === NOVEMBER && day <= 2) {
    return true;
  }

  return false;
}

/**
 * Returns the probability chance (0..1) of triggering the flying witch traverse.
 */
export function getWitchChance(): number {
  return BASE_WITCH_CHANCE;
}

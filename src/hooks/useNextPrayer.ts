import type { PrayerTimes } from "../types/prayer";
import { getNextPrayer } from "../utils/prayer";

export function useNextPrayer(timings: PrayerTimes | undefined, now: Date) {
  if (!timings) {
    return {
      nextPrayer: null,
      remainingSeconds: 0,
    };
  }

  const nextPrayer = getNextPrayer(timings, now);

  const remainingSeconds = Math.max(
    0,
    Math.floor((nextPrayer.date.getTime() - now.getTime()) / 1000),
  );

  return {
    nextPrayer,
    remainingSeconds,
  };
}

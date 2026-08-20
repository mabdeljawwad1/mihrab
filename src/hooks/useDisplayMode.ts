import type { PrayerTimes } from "../types/prayer";
import { useIqama } from "./useIqama";
import { usePrayerState } from "./usePrayerState";

export type DisplayMode = "dashboard" | "adhan" | "iqama";

export function useDisplayMode(timings: PrayerTimes | undefined) {
  const { now, prayers } = usePrayerState(timings);

  const { isIqamaTime } = useIqama(timings, now);

  if (!timings) {
    return {
      mode: "dashboard" as DisplayMode,
      currentPrayer: null,
      now,
    };
  }

  const currentPrayer =
    prayers.find((prayer) => prayer.status === "current") ?? null;

  if (isIqamaTime) {
    return {
      mode: "iqama" as DisplayMode,
      currentPrayer,
      now,
    };
  }

  if (currentPrayer) {
    return {
      mode: "adhan" as DisplayMode,
      currentPrayer,
      now,
    };
  }

  return {
    mode: "dashboard" as DisplayMode,
    currentPrayer: null,
    now,
  };
}

import type { PrayerTimes } from "../types/prayer";
import {
  getNextPrayer,
  getPrayerStatus,
  type PrayerStatus,
} from "../utils/prayer";
import { useClock } from "./useClock";

export interface PrayerState {
  key: string;
  name: string;
  time: string;
  status: PrayerStatus;
}

export interface NextPrayer {
  key: string;
  name: string;
  time: string;
  date: Date;
}

export function usePrayerState(timings: PrayerTimes | undefined) {
  const now = useClock();

  if (!timings) {
    return {
      now,
      nextPrayer: null as NextPrayer | null,
      prayers: [] as PrayerState[],
    };
  }

  const nextPrayer = getNextPrayer(timings, now);

  const prayerKeys = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;

  const prayerArabicNames = {
    Fajr: "الفجر",
    Dhuhr: "الظهر",
    Asr: "العصر",
    Maghrib: "المغرب",
    Isha: "العشاء",
  };

  const prayers: PrayerState[] = prayerKeys.map((key) => ({
    key,
    name: prayerArabicNames[key],
    time: timings[key],
    status: getPrayerStatus(key, timings, nextPrayer.key, now),
  }));

  return {
    now,
    nextPrayer,
    prayers,
  };
}

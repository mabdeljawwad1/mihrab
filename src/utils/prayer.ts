import type { PrayerTimes } from "../types/prayer";

export const prayerNames: {
  key: keyof Pick<PrayerTimes, "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha">;
  name: string;
}[] = [
  { key: "Fajr", name: "الفجر" },
  { key: "Dhuhr", name: "الظهر" },
  { key: "Asr", name: "العصر" },
  { key: "Maghrib", name: "المغرب" },
  { key: "Isha", name: "العشاء" },
];

export type PrayerStatus = "current" | "next" | "upcoming" | "passed";

const CURRENT_PRAYER_DURATION_MINUTES = 15;

export function getPrayerDate(time: string, baseDate = new Date()) {
  const [hours, minutes] = time.split(":").map(Number);

  const date = new Date(baseDate);
  date.setHours(hours, minutes, 0, 0);

  return date;
}

export function getNextPrayer(timings: PrayerTimes, now = new Date()) {
  for (const prayer of prayerNames) {
    const prayerDate = getPrayerDate(timings[prayer.key], now);

    if (prayerDate.getTime() > now.getTime()) {
      return {
        key: prayer.key,
        name: prayer.name,
        time: timings[prayer.key],
        date: prayerDate,
      };
    }
  }

  const fajrTomorrow = getPrayerDate(timings.Fajr, now);

  fajrTomorrow.setDate(fajrTomorrow.getDate() + 1);

  return {
    key: "Fajr" as const,
    name: "الفجر",
    time: timings.Fajr,
    date: fajrTomorrow,
  };
}

export function getPrayerStatus(
  prayerKey: string,
  timings: PrayerTimes,
  nextPrayerKey: string,
  now = new Date(),
): PrayerStatus {
  const prayerIndex = prayerNames.findIndex(
    (prayer) => prayer.key === prayerKey,
  );

  if (prayerIndex === -1) {
    return "passed";
  }

  const prayer = prayerNames[prayerIndex];

  const prayerDate = getPrayerDate(timings[prayer.key], now);

  const currentEnd = new Date(prayerDate);

  currentEnd.setMinutes(
    currentEnd.getMinutes() + CURRENT_PRAYER_DURATION_MINUTES,
  );

  // دخل وقت الصلاة
  if (
    now.getTime() >= prayerDate.getTime() &&
    now.getTime() < currentEnd.getTime()
  ) {
    return "current";
  }

  // هذه هي الصلاة القادمة فقط
  if (prayer.key === nextPrayerKey) {
    return "next";
  }

  // صلاة مستقبلية ولكنها ليست التالية
  if (now.getTime() < prayerDate.getTime()) {
    return "upcoming";
  }

  // صلاة انتهى وقتها
  return "passed";
}

export type PrayerMode = "normal" | "adhan" | "iqama";

export function getPrayerMode(
  prayerStatus: PrayerStatus,
  isIqamaTime: boolean,
): PrayerMode {
  if (isIqamaTime) {
    return "iqama";
  }

  if (prayerStatus === "current") {
    return "adhan";
  }

  return "normal";
}

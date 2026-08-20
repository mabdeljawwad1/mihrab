import type { PrayerTimes } from "../types/prayer";
import type { MosqueSettings } from "../context/SettingsContext";

export type DisplayMode = "dashboard" | "adhan" | "iqama";

const prayerKeys = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;

function getSeconds(time: string) {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 * 60 + minutes * 60;
}

/**
 * تحديد وضع الشاشة الحالي
 *
 * الأولوية:
 *
 * 1. الإقامة
 * 2. الأذان
 * 3. لوحة الصلاة الرئيسية
 */
export function getDisplayMode(
  timings: PrayerTimes,
  now: Date,
  settings: MosqueSettings,
  isIqamaTime: boolean,
): DisplayMode {
  /*
   * الإقامة لها الأولوية على الأذان
   */
  if (isIqamaTime) {
    return "iqama";
  }

  const currentSeconds =
    now.getHours() * 60 * 60 + now.getMinutes() * 60 + now.getSeconds();

  /*
   * البحث عن الصلاة التي نحن داخل
   * مدة الأذان الخاصة بها.
   */
  for (const key of prayerKeys) {
    const prayerSeconds = getSeconds(timings[key]);

    /*
     * adhanDuration مخزنة بالدقائق
     */
    const adhanDurationSeconds = settings.display.adhanDuration * 60;

    const adhanEnd = prayerSeconds + adhanDurationSeconds;

    if (currentSeconds >= prayerSeconds && currentSeconds < adhanEnd) {
      return "adhan";
    }
  }

  /*
   * لا أذان ولا إقامة
   */
  return "dashboard";
}

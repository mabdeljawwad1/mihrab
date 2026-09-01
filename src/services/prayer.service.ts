import { api } from "./api";
import type { PrayerData, PrayerResponse } from "../types/prayer";

const CACHE_KEY = "mihrab_prayer_times";

interface CachedPrayerData {
  date: string;
  data: PrayerData;
}

/* =========================================================
   Location
========================================================= */

export interface PrayerLocation {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

/* =========================================================
   Date
========================================================= */

function getTodayDate(timezone?: string): string {
  try {
    const now = new Date();

    /*
     * استخدام المنطقة الزمنية المختارة لحساب التاريخ.
     */
    if (timezone) {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).formatToParts(now);

      const day = parts.find((part) => part.type === "day")?.value ?? "";
      const month = parts.find((part) => part.type === "month")?.value ?? "";
      const year = parts.find((part) => part.type === "year")?.value ?? "";

      if (day && month && year) {
        return `${day}-${month}-${year}`;
      }
    }
  } catch (error) {
    console.warn(
      "MIHRAB: Could not calculate date using timezone",
      timezone,
      error,
    );
  }

  /*
   * Fallback
   */
  const today = new Date();

  const day = String(today.getDate()).padStart(2, "0");
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const year = today.getFullYear();

  return `${day}-${month}-${year}`;
}

/* =========================================================
   Cache Key
========================================================= */

function getCacheKey(location: PrayerLocation, date: string): string {
  return [
    CACHE_KEY,
    location.latitude,
    location.longitude,
    location.timezone,
    date,
  ].join("_");
}

/* =========================================================
   Read Cache
========================================================= */

function getCachedPrayerTimes(
  location: PrayerLocation,
  date: string,
): PrayerData | null {
  try {
    const key = getCacheKey(location, date);

    const cached = localStorage.getItem(key);

    if (!cached) {
      return null;
    }

    const parsed = JSON.parse(cached) as CachedPrayerData;

    /*
     * لا تستخدم بيانات يوم آخر.
     */
    if (parsed.date !== date) {
      return null;
    }

    return parsed.data;
  } catch (error) {
    console.warn("MIHRAB: Could not read prayer cache", error);

    return null;
  }
}

/* =========================================================
   Save Cache
========================================================= */

function cachePrayerTimes(
  location: PrayerLocation,
  date: string,
  data: PrayerData,
): void {
  try {
    const cached: CachedPrayerData = {
      date,
      data,
    };

    const key = getCacheKey(location, date);

    localStorage.setItem(key, JSON.stringify(cached));
  } catch (error) {
    console.warn("MIHRAB: Could not save prayer cache", error);
  }
}

/* =========================================================
   Get Prayer Times
========================================================= */

export async function getPrayerTimes(
  location: PrayerLocation,
): Promise<PrayerData> {
  const date = getTodayDate(location.timezone);

  try {
    console.log("MIHRAB: Requesting prayer times", {
      date,
      city: location.city,
      country: location.country,
      latitude: location.latitude,
      longitude: location.longitude,
      timezone: location.timezone,
      method: 4,
    });

    const response = await api.get<PrayerResponse>(`/timings/${date}`, {
      params: {
        latitude: location.latitude,
        longitude: location.longitude,
        method: 4,
      },

      timeout: 15000,
    });

    const data = response.data.data;

    console.log("MIHRAB: Prayer times received", data);

    cachePrayerTimes(location, date, data);

    return data;
  } catch (error) {
    console.error("MIHRAB: Prayer API failed", error);

    const cached = getCachedPrayerTimes(location, date);

    if (cached) {
      console.warn("MIHRAB: Using cached prayer times");

      return cached;
    }

    throw error;
  }
}

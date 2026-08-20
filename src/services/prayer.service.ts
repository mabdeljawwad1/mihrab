import { api } from "./api";
import type { PrayerData, PrayerResponse } from "../types/prayer";

export async function getPrayerTimes(
  city: string,
  country: string,
): Promise<PrayerData> {
  const today = new Date();

  const day = String(today.getDate()).padStart(2, "0");

  const month = String(today.getMonth() + 1).padStart(2, "0");

  const year = today.getFullYear();

  const date = `${day}-${month}-${year}`;

  try {
    const response = await api.get<PrayerResponse>(`/timingsByCity/${date}`, {
      params: {
        city,
        country,
        method: 4,
      },
    });

    console.log("MIHRAB Prayer API:", response.data);

    return response.data.data;
  } catch (error) {
    console.error("MIHRAB Prayer API ERROR:", error);

    throw error;
  }
}

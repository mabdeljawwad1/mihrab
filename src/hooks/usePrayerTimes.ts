import { useQuery } from "@tanstack/react-query";

import { getPrayerTimes } from "../services/prayer.service";
import { useSettings } from "../context/SettingsContext";

export function usePrayerTimes() {
  const { settings } = useSettings();

  const { location } = settings;

  return useQuery({
    queryKey: [
      "prayers",
      location.city,
      location.countryCode,
      location.latitude,
      location.longitude,
      location.timezone,
    ],

    queryFn: () =>
      getPrayerTimes({
        city: location.city,
        country: location.country,
        latitude: location.latitude,
        longitude: location.longitude,
        timezone: location.timezone,
      }),

    staleTime: 1000 * 60 * 60,

    retry: 3,

    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),

    refetchOnWindowFocus: false,

    refetchOnReconnect: true,
  });
}

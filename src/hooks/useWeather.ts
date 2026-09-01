import { useQuery } from "@tanstack/react-query";
import { getCurrentWeather } from "../services/weather.service";
import { useSettings } from "../context/SettingsContext";

export function useWeather() {
  const { settings } = useSettings();
  const { latitude, longitude } = settings.location;

  return useQuery({
    queryKey: ["weather", latitude, longitude],

    queryFn: () => getCurrentWeather(latitude, longitude),

    enabled: Number.isFinite(latitude) && Number.isFinite(longitude),

    // تحديث كل 15 دقيقة
    staleTime: 1000 * 60 * 15,
    refetchInterval: 1000 * 60 * 15,

    retry: 1,
  });
}

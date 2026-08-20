import { useQuery } from "@tanstack/react-query";
import { getPrayerTimes } from "../services";
import { mosqueConfig } from "../config/mosque";

export function usePrayerTimes() {
  return useQuery({
    queryKey: ["prayers", mosqueConfig.city],

    queryFn: () => getPrayerTimes(mosqueConfig.city, mosqueConfig.country),

    staleTime: 1000 * 60 * 60,
  });
}

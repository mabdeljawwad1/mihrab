import { useEffect, useState } from "react";

import type { PrayerTimes } from "../types/prayer";
import { useSettings } from "../context/SettingsContext";

function getPrayerSeconds(time: string) {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 * 60 + minutes * 60;
}

export function useAdhanCountdown(
  timings: PrayerTimes | undefined,
  prayerTime: string | undefined,
  now: Date,
) {
  const { settings } = useSettings();

  const [remainingSeconds, setRemainingSeconds] = useState(0);

  useEffect(() => {
    if (!timings || !prayerTime) {
      setRemainingSeconds(0);
      return;
    }

    const currentSeconds =
      now.getHours() * 60 * 60 + now.getMinutes() * 60 + now.getSeconds();

    const startSeconds = getPrayerSeconds(prayerTime);

    /*
     * مدة الأذان بالدقائق
     */
    const adhanDurationSeconds = settings.display.adhanDuration * 60;

    const endSeconds = startSeconds + adhanDurationSeconds;

    const remaining = endSeconds - currentSeconds;

    setRemainingSeconds(Math.max(0, remaining));
  }, [timings, prayerTime, now, settings.display.adhanDuration]);

  return remainingSeconds;
}

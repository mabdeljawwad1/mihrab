import { useEffect, useState } from "react";

import type { PrayerTimes } from "../types/prayer";
import { useSettings } from "../context/SettingsContext";

const prayerKeys = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;

type PrayerKey = (typeof prayerKeys)[number];

const prayerNames: Record<PrayerKey, string> = {
  Fajr: "الفجر",
  Dhuhr: "الظهر",
  Asr: "العصر",
  Maghrib: "المغرب",
  Isha: "العشاء",
};

function getSeconds(time: string) {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 * 60 + minutes * 60;
}

export function useIqama(timings: PrayerTimes | undefined, now: Date) {
  const { settings } = useSettings();

  const [state, setState] = useState({
    prayerName: null as string | null,
    remainingSeconds: 0,
    isIqamaTime: false,
  });

  useEffect(() => {
    if (!timings) {
      setState({
        prayerName: null,
        remainingSeconds: 0,
        isIqamaTime: false,
      });

      return;
    }

    const currentSeconds =
      now.getHours() * 60 * 60 + now.getMinutes() * 60 + now.getSeconds();

    for (const key of prayerKeys) {
      const prayerSeconds = getSeconds(timings[key]);

      /*
       * مدة الانتظار من الأذان
       * إلى بداية الإقامة بالدقائق.
       */
      const iqamaDelaySeconds = settings.iqama[key] * 60;

      const iqamaStart = prayerSeconds + iqamaDelaySeconds;

      /*
       * مدة عرض شاشة الإقامة
       * مخزنة بالثواني.
       */
      const iqamaDisplayDuration = settings.display.iqamaDisplayDuration;

      const iqamaEnd = iqamaStart + iqamaDisplayDuration;

      if (currentSeconds >= iqamaStart && currentSeconds < iqamaEnd) {
        setState({
          prayerName: prayerNames[key],

          remainingSeconds: iqamaEnd - currentSeconds,

          isIqamaTime: true,
        });

        return;
      }
    }

    setState({
      prayerName: null,
      remainingSeconds: 0,
      isIqamaTime: false,
    });
  }, [timings, now, settings.iqama, settings.display.iqamaDisplayDuration]);

  return state;
}

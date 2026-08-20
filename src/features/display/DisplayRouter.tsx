import PrayerTimesWidget from "../dashboard/components/PrayerTimesWidget";
import PrayerMode from "../prayer/components/PrayerMode";
import IqamaMode from "../prayer/components/IqamaMode";

import type { PrayerData } from "../../types/prayer";
import type { PrayerState, NextPrayer } from "../../hooks/usePrayerState";
import type { DisplayMode } from "../../utils/display";

interface DisplayRouterProps {
  mode: DisplayMode;

  date: PrayerData["date"];

  prayers: PrayerState[];

  nextPrayer: NextPrayer | null;
  remainingSeconds: number;

  currentPrayer: PrayerState | null;

  prayerName: string | null;

  iqamaRemainingSeconds: number;

  isIqamaTime: boolean;

  adhanRemainingSeconds: number;

  onSettings: () => void;
}

export default function DisplayRouter({
  mode,
  date,
  prayers,
  nextPrayer,
  remainingSeconds,
  currentPrayer,
  prayerName,
  iqamaRemainingSeconds,
  isIqamaTime,
  adhanRemainingSeconds,
  onSettings,
}: DisplayRouterProps) {
  /*
   * شاشة الإقامة
   */
  if (mode === "iqama" && prayerName) {
    return (
      <IqamaMode
        prayerName={prayerName}
        remainingSeconds={iqamaRemainingSeconds}
      />
    );
  }

  /*
   * شاشة الأذان
   */
  if (mode === "adhan" && currentPrayer) {
    return (
      <PrayerMode
        prayer={currentPrayer}
        remainingSeconds={adhanRemainingSeconds}
      />
    );
  }

  /*
   * الشاشة الرئيسية
   */
  return (
    <PrayerTimesWidget
      date={date}
      prayers={prayers}
      nextPrayer={nextPrayer}
      remainingSeconds={remainingSeconds}
      prayerName={prayerName}
      iqamaRemainingSeconds={iqamaRemainingSeconds}
      isIqamaTime={isIqamaTime}
      onSettings={onSettings}
    />
  );
}

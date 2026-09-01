import PrayerTimesWidget from "../dashboard/components/PrayerTimesWidget";
import PrayerMode from "../prayer/components/PrayerMode";
import IqamaMode from "../prayer/components/IqamaMode";

import type { PrayerState } from "../../hooks/usePrayerState";
import type { DisplayMode } from "../../utils/display";

interface DisplayRouterProps {
  mode: DisplayMode;
  currentPrayer: PrayerState | null;
  prayerName: string | null;
  iqamaRemainingSeconds: number;
  adhanRemainingSeconds: number;
  onSettings: () => void;
}

export default function DisplayRouter({
  mode,
  currentPrayer,
  prayerName,
  iqamaRemainingSeconds,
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
    <PrayerTimesWidget onSettings={onSettings} />
  );
}

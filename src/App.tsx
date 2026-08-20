import { Box } from "@mui/material";
import { useState } from "react";

import { useSettings } from "./context/SettingsContext";
import Background from "./components/layout/Background/Background";

import DisplayRouter from "./features/display/DisplayRouter";
import SettingsPage from "./features/settings/SettingsPage";

import { usePrayerTimes } from "./hooks/usePrayerTimes";
import { usePrayerState } from "./hooks/usePrayerState";
import { useNextPrayer } from "./hooks/useNextPrayer";
import { useIqama } from "./hooks/useIqama";
import { useAdhanCountdown } from "./hooks/useAdhanCountdown";
import { useClock } from "./hooks/useClock";

import { getDisplayMode } from "./utils/display";

export default function App() {
  const [showSettings, setShowSettings] = useState(false);

  const { settings } = useSettings();

  const now = useClock();

  const { data, isLoading, isError } = usePrayerTimes();

  const { prayers, nextPrayer } = usePrayerState(data?.timings);

  const { remainingSeconds } = useNextPrayer(data?.timings, now);

  const {
    prayerName,
    remainingSeconds: iqamaRemainingSeconds,
    isIqamaTime,
  } = useIqama(data?.timings, now);

  const currentPrayer =
    prayers.find((prayer) => prayer.status === "current") ?? null;

  const adhanRemainingSeconds = useAdhanCountdown(
    data?.timings,
    currentPrayer?.time,
    now,
  );

  const displayMode = data?.timings
    ? getDisplayMode(data.timings, now, settings, isIqamaTime)
    : "dashboard";

  /* =========================================================
     Settings
  ========================================================= */

  if (showSettings) {
    return (
      <Background>
        <Box
          sx={{
            width: "100%",
            minHeight: "100vh",
          }}
        >
          <SettingsPage onBack={() => setShowSettings(false)} />
        </Box>
      </Background>
    );
  }

  /* =========================================================
     Loading
  ========================================================= */

  if (isLoading) {
    return (
      <Background>
        <Box
          sx={{
            width: "100%",
            minHeight: "100vh",

            display: "flex",

            alignItems: "center",

            justifyContent: "center",

            fontSize: "32px",

            direction: "rtl",
          }}
        >
          جاري تحميل أوقات الصلاة...
        </Box>
      </Background>
    );
  }

  /* =========================================================
     Error
  ========================================================= */

  if (isError || !data) {
    return (
      <Background>
        <Box
          sx={{
            width: "100%",
            minHeight: "100vh",

            display: "flex",

            alignItems: "center",

            justifyContent: "center",

            fontSize: "32px",

            direction: "rtl",
          }}
        >
          تعذر تحميل أوقات الصلاة.
        </Box>
      </Background>
    );
  }

  /* =========================================================
     Main Display
  ========================================================= */

  return (
    <Background>
      <Box
        sx={{
          width: "100%",
          minHeight: "100vh",

          direction: "rtl",

          boxSizing: "border-box",
        }}
      >
        <DisplayRouter
          mode={displayMode}
          date={data.date}
          prayers={prayers}
          nextPrayer={nextPrayer}
          remainingSeconds={remainingSeconds}
          currentPrayer={currentPrayer}
          prayerName={prayerName}
          iqamaRemainingSeconds={iqamaRemainingSeconds}
          isIqamaTime={isIqamaTime}
          adhanRemainingSeconds={adhanRemainingSeconds}
          onSettings={() => setShowSettings(true)}
        />
      </Box>
    </Background>
  );
}

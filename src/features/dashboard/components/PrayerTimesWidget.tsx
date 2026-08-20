import { Box, Typography } from "@mui/material";

import Header from "../../../components/layout/Header/Header";
import PrayerCard from "../../../components/ui/PrayerCard/PrayerCard";
import DhikrTicker from "../../dhikr/components/DhikrTicker";

import { usePrayerTimes } from "../../../hooks/usePrayerTimes";
import { usePrayerState } from "../../../hooks/usePrayerState";
import { useNextPrayer } from "../../../hooks/useNextPrayer";
import { useIqama } from "../../../hooks/useIqama";
import { useSettings } from "../../../context/SettingsContext";

import type { PrayerData } from "../../../types/prayer";

interface PrayerTimesWidgetProps {
  onSettings?: () => void;

  date?: PrayerData["date"];

  prayers?: ReturnType<typeof usePrayerState>["prayers"];

  nextPrayer?: ReturnType<typeof usePrayerState>["nextPrayer"];

  remainingSeconds?: number;

  prayerName?: string | null;

  iqamaRemainingSeconds?: number;

  isIqamaTime?: boolean;
}

export default function PrayerTimesWidget({
  onSettings,
}: PrayerTimesWidgetProps) {
  const { data, isLoading, isError } = usePrayerTimes();

  /*
   * =========================================================
   * Loading
   * =========================================================
   */

  if (isLoading) {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100vh",

          display: "flex",
          alignItems: "center",
          justifyContent: "center",

          direction: "rtl",
        }}
      >
        <Typography
          sx={{
            fontSize: {
              xs: 20,
              md: 28,
            },
          }}
        >
          جاري تحميل مواقيت الصلاة...
        </Typography>
      </Box>
    );
  }

  /*
   * =========================================================
   * Error
   * =========================================================
   */

  if (isError || !data) {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100vh",

          display: "flex",
          alignItems: "center",
          justifyContent: "center",

          direction: "rtl",
        }}
      >
        <Typography
          sx={{
            fontSize: {
              xs: 18,
              md: 26,
            },
          }}
        >
          تعذر تحميل مواقيت الصلاة
        </Typography>
      </Box>
    );
  }

  return <PrayerTimesContent data={data} onSettings={onSettings} />;
}

/*
 * =========================================================
 * Prayer Times Content
 * =========================================================
 */

interface PrayerTimesContentProps {
  data: PrayerData;
  onSettings?: () => void;
}

function PrayerTimesContent({ data, onSettings }: PrayerTimesContentProps) {
  const { settings } = useSettings();

  /*
   * =========================================================
   * Prayer State
   * =========================================================
   */

  const { now, prayers, nextPrayer } = usePrayerState(data.timings);

  /*
   * =========================================================
   * Next Prayer Countdown
   * =========================================================
   */

  const { remainingSeconds } = useNextPrayer(data.timings, now);

  /*
   * =========================================================
   * Iqama
   * =========================================================
   */

  const {
    prayerName,
    remainingSeconds: iqamaRemainingSeconds,
    isIqamaTime,
  } = useIqama(data.timings, now);

  /*
   * =========================================================
   * Dhikr
   * =========================================================
   */

  const showDhikr = settings.dhikr?.enabled === true;

  /*
   * =========================================================
   * Main Layout
   * =========================================================
   */

  return (
    <Box
      sx={{
        width: "100%",
        height: "100vh",

        boxSizing: "border-box",

        px: {
          xs: 2,
          sm: 3,
          md: 4,
          lg: 5,
        },

        pt: {
          xs: 1,
          sm: 1.5,
          md: 2,
        },

        pb: {
          xs: 0.5,
          sm: 0.75,
          md: 1,
        },

        display: "flex",
        flexDirection: "column",

        direction: "rtl",

        overflowX: "hidden",
        overflowY: "auto",
      }}
    >
      {/* =====================================================
          Header
      ===================================================== */}

      <Box
        sx={{
          width: "100%",

          flexShrink: 0,
        }}
      >
        <Header date={data.date} onSettings={onSettings ?? (() => {})} />
      </Box>

      {/* =====================================================
          Main Flexible Area
      ===================================================== */}

      <Box
        sx={{
          width: "100%",

          flex: 1,

          minHeight: 0,

          display: "flex",
          flexDirection: "column",

          justifyContent: showDhikr ? "space-between" : "flex-start",

          gap: showDhikr
            ? {
                xs: 1,
                sm: 1.5,
                md: 2,
              }
            : {
                xs: 1.5,
                sm: 2,
                md: 2.5,
              },

          overflow: "visible",
        }}
      >
        {/* ===================================================
            Next Prayer
        =================================================== */}

        {nextPrayer && (
          <Box
            sx={{
              width: "100%",

              display: "flex",
              justifyContent: "center",

              flexShrink: 1,

              minHeight: 0,

              py: {
                xs: 0.75,
                sm: 1,
                md: 1.25,
              },
            }}
          >
            <Box
              sx={{
                width: "100%",

                maxWidth: 900,

                minHeight: {
                  xs: 160,
                  sm: 175,
                  md: 190,
                  lg: 200,
                },

                maxHeight: {
                  md: 230,
                  lg: 240,
                },

                px: {
                  xs: 2.5,
                  sm: 3.5,
                  md: 5,
                },

                py: {
                  xs: 2,
                  sm: 2.5,
                  md: 3,
                },

                boxSizing: "border-box",

                borderRadius: {
                  xs: 3,
                  md: 4,
                },

                display: "flex",
                flexDirection: "column",

                alignItems: "center",
                justifyContent: "center",

                textAlign: "center",

                background:
                  "linear-gradient(135deg, rgba(98, 101, 107, 0.78), rgba(25, 33, 46, 0.58))",

                border: "1px solid rgba(255,255,255,0.14)",

                boxShadow:
                  "0 12px 40px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.06)",

                backdropFilter: "blur(3px)",

                position: "relative",

                overflow: "hidden",

                "&::before": {
                  content: '""',

                  position: "absolute",

                  top: 0,
                  left: 0,
                  right: 0,

                  height: 4,

                  background: "#22C55E",
                },
              }}
            >
              {/* =================================================
                  Title
              ================================================= */}

              <Typography
                sx={{
                  fontSize: {
                    xs: 13,
                    sm: 15,
                    md: 17,
                    lg: 19,
                  },

                  fontWeight: 500,

                  opacity: 0.7,

                  mb: {
                    xs: 0.25,
                    md: 0.5,
                  },
                }}
              >
                الصلاة القادمة
              </Typography>

              {/* =================================================
                  Prayer Name
              ================================================= */}

              <Typography
                sx={{
                  fontSize: {
                    xs: 28,
                    sm: 34,
                    md: 44,
                    lg: 50,
                  },

                  lineHeight: 1.05,

                  fontWeight: 800,

                  letterSpacing: "-0.02em",

                  mb: {
                    xs: 0.25,
                    md: 0.5,
                  },
                }}
              >
                {nextPrayer.name}
              </Typography>

              {/* =================================================
                  Prayer Time
              ================================================= */}

              <Typography
                sx={{
                  fontSize: {
                    xs: 18,
                    sm: 22,
                    md: 27,
                    lg: 30,
                  },

                  fontWeight: 600,

                  opacity: 0.85,

                  mb: {
                    xs: 0.5,
                    md: 0.75,
                  },
                }}
              >
                {nextPrayer.time}
              </Typography>

              {/* =================================================
                  Countdown
              ================================================= */}

              <Typography
                sx={{
                  fontSize: {
                    xs: 27,
                    sm: 34,
                    md: 45,
                    lg: 52,
                  },

                  lineHeight: 1,

                  fontWeight: 800,

                  color: "#22C55E",

                  direction: "ltr",

                  fontVariantNumeric: "tabular-nums",

                  letterSpacing: "0.04em",

                  textShadow: "0 0 20px rgba(34,197,94,0.20)",
                }}
              >
                {formatRemainingTime(remainingSeconds)}
              </Typography>

              {/* =================================================
                  Description
              ================================================= */}

              <Typography
                sx={{
                  mt: {
                    xs: 0.25,
                    md: 0.5,
                  },

                  fontSize: {
                    xs: 10,
                    md: 12,
                  },

                  opacity: 0.5,
                }}
              >
                متبقي على الصلاة
              </Typography>
            </Box>
          </Box>
        )}

        {/* ===================================================
            Prayer Cards
        =================================================== */}

        <Box
          sx={{
            width: "100%",

            display: "grid",

            gridTemplateColumns: {
              xs: "repeat(2, 1fr)",
              sm: "repeat(3, 1fr)",
              md: "repeat(5, 1fr)",
            },

            gap: {
              xs: 1,
              sm: 1.5,
              md: 2,
              lg: 2.25,
            },

            flexShrink: 1,

            minHeight: 0,
          }}
        >
          {prayers.map((prayer) => {
            const prayerKey = prayer.key as
              | "Fajr"
              | "Dhuhr"
              | "Asr"
              | "Maghrib"
              | "Isha";

            const iqamaMinutes = settings.iqama[prayerKey];

            const iqamaTime =
              iqamaMinutes !== undefined
                ? calculateIqamaTime(prayer.time, iqamaMinutes)
                : undefined;

            return (
              <PrayerCard
                key={prayer.key}
                name={prayer.name}
                time={prayer.time}
                iqamaTime={iqamaTime}
                status={prayer.status}
              />
            );
          })}
        </Box>

        {/* ===================================================
            Iqama
        =================================================== */}

        {isIqamaTime && prayerName && (
          <Box
            sx={{
              width: "100%",

              display: "flex",
              justifyContent: "center",

              flexShrink: 0,

              py: {
                xs: 0.5,
                md: 0.75,
              },
            }}
          >
            <Box
              sx={{
                px: {
                  xs: 2,
                  md: 3,
                },

                py: {
                  xs: 0.75,
                  md: 1,
                },

                borderRadius: 3,

                backgroundColor: "rgba(34, 197, 94, 0.12)",

                border: "1px solid rgba(34, 197, 94, 0.35)",

                textAlign: "center",
              }}
            >
              <Typography
                sx={{
                  fontSize: {
                    xs: 13,
                    md: 16,
                  },

                  opacity: 0.75,
                }}
              >
                إقامة صلاة {prayerName}
              </Typography>

              <Typography
                sx={{
                  mt: 0.25,

                  fontSize: {
                    xs: 24,
                    md: 30,
                  },

                  fontWeight: 800,

                  color: "#22C55E",

                  direction: "ltr",
                }}
              >
                {formatRemainingTime(iqamaRemainingSeconds)}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>

      {/* =====================================================
          Dhikr / Hadith
      ===================================================== */}

      {showDhikr && (
        <Box
          sx={{
            width: "100%",

            flexShrink: 0,

            mt: {
              xs: 0.5,
              md: 1,
            },

            pb: {
              xs: 0.25,
              md: 0.5,
            },
          }}
        >
          <DhikrTicker />
        </Box>
      )}
    </Box>
  );
}
// Calcutae iqama time
function calculateIqamaTime(prayerTime: string, minutes: number): string {
  const match = prayerTime.match(/^(\d{1,2}):(\d{2})/);

  if (!match) {
    return prayerTime;
  }

  const hours = Number(match[1]);
  const mins = Number(match[2]);

  const totalMinutes = hours * 60 + mins + minutes;

  const iqamaHours = Math.floor(totalMinutes / 60) % 24;
  const iqamaMinutes = totalMinutes % 60;

  return `${String(iqamaHours).padStart(2, "0")}:${String(
    iqamaMinutes,
  ).padStart(2, "0")}`;
}
/*
 * =========================================================
 * Format Countdown
 * =========================================================
 */

function formatRemainingTime(seconds: number) {
  const safeSeconds = Math.max(0, Math.floor(seconds));

  const hours = Math.floor(safeSeconds / 3600);

  const minutes = Math.floor((safeSeconds % 3600) / 60);

  const remaining = safeSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0",
    )}:${String(remaining).padStart(2, "0")}`;
  }

  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(
    2,
    "0",
  )}`;
}

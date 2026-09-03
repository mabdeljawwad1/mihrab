import { Box, Typography } from "@mui/material";

import Header from "../../../components/layout/Header/Header";
import PrayerCard from "../../../components/ui/PrayerCard/PrayerCard";
import DhikrTicker from "../../dhikr/components/DhikrTicker";

import { usePrayerTimes } from "../../../hooks/usePrayerTimes";
import { usePrayerState } from "../../../hooks/usePrayerState";
import { useNextPrayer } from "../../../hooks/useNextPrayer";
import { useIqama } from "../../../hooks/useIqama";
import { useSettings } from "../../../context/SettingsContext";
import { formatPrayerTime, formatCountdown } from "../../../utils/time";

export interface PrayerTimesWidgetProps {
  onSettings?: () => void;
}

export default function PrayerTimesWidget({
  onSettings,
}: PrayerTimesWidgetProps) {
  const { data, isLoading, isError } = usePrayerTimes();

  if (isLoading) {
    return <CenteredMessage text="جاري تحميل مواقيت الصلاة..." />;
  }

  if (isError || !data) {
    return <CenteredMessage text="تعذر تحميل مواقيت الصلاة" />;
  }

  return <PrayerTimesContent data={data} onSettings={onSettings} />;
}

function CenteredMessage({ text }: { text: string }) {
  return (
    <Box
      sx={{
        width: "100%",
        height: "100dvh",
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
            md: 32,
            lg: 36,
            xl: 42,
          },
          fontWeight: 600,
        }}
      >
        {text}
      </Typography>
    </Box>
  );
}

interface PrayerTimesContentProps {
  data: ReturnType<typeof usePrayerTimes>["data"];
  onSettings?: () => void;
}

function PrayerTimesContent({ data, onSettings }: PrayerTimesContentProps) {
  const { settings } = useSettings();

  const { now, prayers, nextPrayer } = usePrayerState(data?.timings);
  const { remainingSeconds } = useNextPrayer(data?.timings, now);

  const {
    prayerName,
    remainingSeconds: iqamaRemainingSeconds,
    isIqamaTime,
  } = useIqama(data?.timings, now);

  if (!data) return null;

  const showDhikr = settings.dhikr.enabled;

  return (
    <Box
      sx={{
        width: "100%",
        height: "100dvh",
        maxHeight: "100dvh",
        boxSizing: "border-box",
        px: {
          xs: 2,
          sm: 3,
          md: 4,
          lg: 5,
          xl: 7,
        },
        pt: {
          xs: 1,
          md: 1.5,
          lg: 2,
          xl: 2.5,
        },
        pb: {
          xs: 0.75,
          md: 1.25,
          xl: 1.5,
        },
        display: "flex",
        flexDirection: "column",
        direction: "rtl",
        overflow: "hidden",
      }}
    >
      <Box sx={{ flexShrink: 0 }}>
        <Header date={data.date} onSettings={onSettings ?? (() => {})} />
      </Box>

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          gap: {
            xs: 1,
            md: 1.5,
            lg: 2,
            xl: 2.5,
          },
        }}
      >
        {nextPrayer && (
          <Box
            sx={{
              flex: "0 0 auto",
              width: "100%",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Box
              sx={{
                width: "100%",
                maxWidth: {
                  xs: 980,
                  xl: 1400,
                },
                minHeight: {
                  xs: 145,
                  sm: 160,
                  md: 180,
                  lg: 200,
                  xl: 255,
                },
                maxHeight: {
                  md: 215,
                  lg: 240,
                  xl: 295,
                },
                px: {
                  xs: 2,
                  sm: 3,
                  md: 4,
                  xl: 6,
                },
                py: {
                  xs: 1.5,
                  md: 2,
                  xl: 2.5,
                },
                boxSizing: "border-box",
                borderRadius: {
                  xs: 3,
                  md: 4,
                  xl: 5,
                },
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                background:
                  "linear-gradient(135deg, rgba(98,101,107,.78), rgba(25,33,46,.58))",
                border: "1px solid rgba(255,255,255,.14)",
                boxShadow:
                  "0 12px 40px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.06)",
                backdropFilter: "blur(4px)",
                position: "relative",
                overflow: "hidden",
                "&::before": {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: {
                    xs: 3,
                    md: 4,
                    xl: 5,
                  },
                  background: settings.theme.primary,
                },
              }}
            >
              <Typography
                sx={{
                  fontSize: {
                    xs: 12,
                    md: 16,
                    lg: 18,
                    xl: 23,
                  },
                  opacity: 0.7,
                  lineHeight: 1.1,
                }}
              >
                الصلاة القادمة
              </Typography>

              <Typography
                sx={{
                  fontSize: {
                    xs: 28,
                    sm: 34,
                    md: 42,
                    lg: 50,
                    xl: 64,
                  },
                  lineHeight: 1.05,
                  fontWeight: 800,
                  mt: {
                    xs: 0.25,
                    xl: 0.5,
                  },
                }}
              >
                {nextPrayer.name}
              </Typography>

              <Typography
                sx={{
                  fontSize: {
                    xs: 18,
                    md: 26,
                    lg: 31,
                    xl: 40,
                  },
                  fontWeight: 600,
                  opacity: 0.9,
                  direction: "ltr",
                  lineHeight: 1.1,
                }}
              >
                {formatPrayerTime(nextPrayer.time)}
              </Typography>

              <Typography
                sx={{
                  fontSize: {
                    xs: 27,
                    sm: 34,
                    md: 44,
                    lg: 52,
                    xl: 68,
                  },
                  lineHeight: 1,
                  fontWeight: 800,
                  color: settings.theme.primary,
                  direction: "ltr",
                  fontVariantNumeric: "tabular-nums",
                  letterSpacing: ".03em",
                  mt: {
                    xs: 0.25,
                    xl: 0.5,
                  },
                }}
              >
                {formatCountdown(remainingSeconds)}
              </Typography>

              <Typography
                sx={{
                  fontSize: {
                    xs: 9,
                    md: 12,
                    lg: 13,
                    xl: 15,
                  },
                  opacity: 0.5,
                  mt: 0.25,
                }}
              >
                متبقي على الصلاة
              </Typography>
            </Box>
          </Box>
        )}

        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: "grid",
            gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
            gap: {
              xs: 0.75,
              sm: 1,
              md: 1.5,
              lg: 2,
              xl: 2.5,
            },
            alignItems: "stretch",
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
            const iqamaTime = calculateIqamaTime(prayer.time, iqamaMinutes);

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

        {isIqamaTime && prayerName && (
          <Box
            sx={{
              flexShrink: 0,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Box
              sx={{
                px: {
                  xs: 2,
                  md: 3,
                  xl: 4,
                },
                py: {
                  xs: 0.5,
                  md: 0.75,
                  xl: 1,
                },
                borderRadius: 3,
                backgroundColor: "rgba(34,197,94,.12)",
                border: "1px solid rgba(34,197,94,.35)",
                textAlign: "center",
              }}
            >
              <Typography
                sx={{
                  fontSize: {
                    xs: 11,
                    md: 15,
                    lg: 17,
                    xl: 19,
                  },
                  opacity: 0.75,
                }}
              >
                إقامة صلاة {prayerName}
              </Typography>

              <Typography
                sx={{
                  mt: 0.15,
                  fontSize: {
                    xs: 22,
                    md: 29,
                    lg: 32,
                    xl: 36,
                  },
                  fontWeight: 800,
                  color: settings.theme.primary,
                  direction: "ltr",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {formatCountdown(iqamaRemainingSeconds)}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>

      {showDhikr && (
        <Box
          sx={{
            flexShrink: 0,
            width: "100%",
            mt: {
              xs: 0.75,
              md: 1,
              xl: 1.25,
            },
          }}
        >
          <DhikrTicker />
        </Box>
      )}
    </Box>
  );
}

function calculateIqamaTime(prayerTime: string, minutes: number): string {
  const match = prayerTime.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return prayerTime;

  const hours = Number(match[1]);
  const mins = Number(match[2]);

  const totalMinutes = hours * 60 + mins + Math.max(0, minutes);

  const iqamaHours = Math.floor(totalMinutes / 60) % 24;

  const iqamaMinutes = totalMinutes % 60;

  return `${String(iqamaHours).padStart(2, "0")}:${String(
    iqamaMinutes,
  ).padStart(2, "0")}`;
}

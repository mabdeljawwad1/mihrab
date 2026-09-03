import { Box, Typography } from "@mui/material";
import type { PrayerStatus } from "../../../utils/prayer";
import { formatPrayerTime } from "../../../utils/time";
import { useSettings } from "../../../context/SettingsContext";

interface PrayerCardProps {
  name: string;
  time: string;
  iqamaTime?: string;
  status: PrayerStatus;
}

export default function PrayerCard({
  name,
  time,
  iqamaTime,
  status,
}: PrayerCardProps) {
  const { settings } = useSettings();

  const isCurrent = status === "current";
  const isNext = status === "next";
  const isPassed = status === "passed";

  const showIqama =
    settings.display.showIqamaInPrayerCards && Boolean(iqamaTime);

  return (
    <Box
      sx={{
        position: "relative",
        minWidth: 0,
        minHeight: {
          xs: 125,
          md: 150,
          lg: 175,
          xl: 235,
        },
        height: "100%",
        p: {
          xs: 1.5,
          md: 2.25,
          lg: 2.75,
          xl: 3.5,
        },
        boxSizing: "border-box",
        textAlign: "center",
        borderRadius: {
          xs: 2.5,
          md: 3,
          xl: 4,
        },
        backgroundColor: isCurrent
          ? "rgba(34,197,94,.22)"
          : isNext
            ? "rgba(34,197,94,.12)"
            : settings.theme.panel,
        border: isCurrent
          ? `3px solid ${settings.theme.primary}`
          : isNext
            ? `2px solid ${settings.theme.primary}88`
            : "1px solid rgba(255,255,255,.08)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        opacity: isPassed ? 0.62 : 1,
        boxShadow: isCurrent
          ? `0 0 35px ${settings.theme.primary}40`
          : isNext
            ? `0 0 20px ${settings.theme.primary}20`
            : "none",
        overflow: "hidden",
      }}
    >
      {(isCurrent || isNext) && (
        <Typography
          sx={{
            fontSize: {
              xs: 10,
              md: 13,
              lg: 16,
              xl: 21,
            },
            fontWeight: 800,
            color: settings.theme.primary,
            mb: {
              xs: 0.5,
              md: 0.75,
              xl: 1,
            },
            lineHeight: 1.1,
          }}
        >
          {isCurrent ? "حان الآن" : "الصلاة القادمة"}
        </Typography>
      )}

      <Typography
        sx={{
          fontSize: {
            xs: 18,
            md: 24,
            lg: 28,
            xl: 38,
          },
          fontWeight: 700,
          lineHeight: 1.15,
          whiteSpace: "nowrap",
        }}
      >
        {name}
      </Typography>

      <Typography
        sx={{
          mt: {
            xs: 0.75,
            md: 1,
            xl: 1.25,
          },
          fontSize: {
            xs: 25,
            md: 33,
            lg: 39,
            xl: 54,
          },
          fontWeight: 800,
          color: isCurrent || isNext ? settings.theme.primary : "inherit",
          direction: "ltr",
          lineHeight: 1.1,
          whiteSpace: "nowrap",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {formatPrayerTime(time)}
      </Typography>

      {showIqama && (
        <Typography
          sx={{
            mt: {
              xs: 0.5,
              md: 0.75,
              xl: 1,
            },
            fontSize: {
              xs: 12,
              md: 15,
              lg: 18,
              xl: 23,
            },
            fontWeight: 600,
            color: settings.theme.primary,
            direction: "ltr",
            opacity: 0.9,
            whiteSpace: "nowrap",
            lineHeight: 1.1,
          }}
        >
          إقامة {formatPrayerTime(iqamaTime!)}
        </Typography>
      )}
    </Box>
  );
}

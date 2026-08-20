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

  const showIqama = settings.display.showIqamaInPrayerCards && !!iqamaTime;

  return (
    <Box
      sx={{
        position: "relative",

        p: { xs: 2, md: 2.5 },

        textAlign: "center",

        borderRadius: 3,

        backdropFilter: "blur(1px)",

        backgroundColor: isCurrent
          ? "rgba(34, 197, 94, 0.22)"
          : isNext
            ? "rgba(34, 197, 94, 0.12)"
            : "rgba(24, 34, 53, 0.58)",

        border: isCurrent
          ? `2px solid ${settings.theme.primary}`
          : isNext
            ? `2px solid ${settings.theme.primary}88`
            : "1px solid rgba(255,255,255,0.08)",

        minHeight: {
          xs: showIqama ? 155 : 120,
          md: showIqama ? 175 : 140,
        },

        display: "flex",
        flexDirection: "column",
        justifyContent: "center",

        opacity: isPassed ? 0.65 : 1,

        boxShadow: isCurrent
          ? `0 0 35px ${settings.theme.primary}40`
          : isNext
            ? `0 0 20px ${settings.theme.primary}20`
            : "none",

        transition: "all 0.25s ease",

        "&:hover": {
          transform: "translateY(-3px)",
        },
      }}
    >
      {/* =========================
          الحالة
      ========================= */}

      {isCurrent && (
        <Typography
          sx={{
            position: "absolute",
            top: 8,
            left: 0,
            right: 0,

            fontSize: {
              xs: 12,
              md: 14,
            },

            fontWeight: 800,

            color: settings.theme.primary,
          }}
        >
          حان الآن
        </Typography>
      )}

      {isNext && (
        <Typography
          sx={{
            position: "absolute",
            top: 8,
            left: 0,
            right: 0,

            fontSize: {
              xs: 11,
              md: 13,
            },

            fontWeight: 700,

            color: settings.theme.primary,
          }}
        >
          الصلاة القادمة
        </Typography>
      )}

      {/* =========================
          اسم الصلاة
      ========================= */}

      <Typography
        sx={{
          fontSize: {
            xs: 20,
            md: 24,
          },

          fontWeight: 600,

          mb: 0.5,

          mt: isCurrent || isNext ? 2 : 0,
        }}
      >
        {name}
      </Typography>

      {/* =========================
          وقت الصلاة
      ========================= */}

      <Typography
        sx={{
          fontSize: {
            xs: 28,
            md: 34,
          },

          fontWeight: 700,

          color: isCurrent || isNext ? settings.theme.primary : "inherit",

          direction: "ltr",

          lineHeight: 1.2,
        }}
      >
        {formatPrayerTime(time)}
      </Typography>

      {/* =========================
          وقت الإقامة
      ========================= */}

      {showIqama && (
        <Box
          sx={{
            mt: 1.2,

            display: "flex",

            alignItems: "center",

            justifyContent: "center",

            gap: 0.8,
          }}
        >
          <Typography
            sx={{
              fontSize: {
                xs: 12,
                md: 14,
              },

              fontWeight: 600,

              opacity: 0.65,
            }}
          ></Typography>

          <Typography
            sx={{
              fontSize: {
                xs: 17,
                md: 20,
              },

              fontWeight: 700,

              color: settings.theme.primary,

              direction: "ltr",
            }}
          >
            {formatPrayerTime(iqamaTime)}
          </Typography>
        </Box>
      )}
    </Box>
  );
}

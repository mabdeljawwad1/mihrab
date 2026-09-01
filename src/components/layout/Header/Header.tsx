import { Box, IconButton, Typography } from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";

import {
  useClock,
  formatClockTime,
  formatClockDate,
} from "../../../hooks/useClock";

import type { PrayerData } from "../../../types/prayer";
import { toArabicDigits } from "../../../utils/time";

import { useSettings } from "../../../context/SettingsContext";
import { useWeather } from "../../../hooks/useWeather";
import { weatherCodeToIcon } from "../../../services/weather.service";

interface HeaderProps {
  date: PrayerData["date"];
  onSettings: () => void;
}

export default function Header({ date, onSettings }: HeaderProps) {
  const { settings } = useSettings();

  const currentTime = useClock();

  const { data: weather } = useWeather();

  /*
   * =====================================================
   * TIME ZONE
   * =====================================================
   *
   * جميع أوقات العرض تستخدم المنطقة الزمنية
   * المحددة في Settings.
   *
   * الافتراضي:
   * Asia/Hebron
   */
  const timeZone = settings.location.timezone;

  const time = formatClockTime(currentTime, timeZone);

  const clockDate = formatClockDate(currentTime, timeZone);

  return (
    <Box
      component="header"
      sx={{
        width: "100%",
        display: "grid",
        gridTemplateColumns: "auto 1fr auto auto auto",
        alignItems: "center",
        gap: {
          xs: 1.5,
          md: 3,
        },
        direction: "rtl",
        mb: {
          xs: 1.5,
          md: 2,
        },
      }}
    >
      {/* SETTINGS */}

      <IconButton
        onClick={onSettings}
        aria-label="الإعدادات"
        title="الإعدادات"
        sx={{
          width: {
            xs: 42,
            md: 52,
          },
          height: {
            xs: 42,
            md: 52,
          },

          color: settings.theme.primary,

          opacity: 0.8,

          "&:hover": {
            opacity: 1,
            backgroundColor: "rgba(255,255,255,0.08)",
          },

          "&:focus-visible": {
            outline: `3px solid ${settings.theme.primary}`,
            outlineOffset: 4,
          },
        }}
      >
        <SettingsIcon
          sx={{
            fontSize: {
              xs: 26,
              md: 32,
            },
          }}
        />
      </IconButton>

      {/* MOSQUE NAME */}

      <Box
        sx={{
          minWidth: 0,
          textAlign: "right",
        }}
      >
        <Typography
          noWrap
          sx={{
            fontSize: {
              xs: 23,
              md: 32,
              lg: 40,
              xl: 54,
            },

            fontWeight: 800,

            lineHeight: 1.15,

            color: settings.theme.text,
          }}
        >
          {settings.name}
        </Typography>

        <Typography
          sx={{
            mt: 0.25,

            fontSize: {
              xs: 13,
              md: 17,
              xl: 22,
            },

            opacity: 0.6,
          }}
        >
          مواقيت الصلاة
        </Typography>
      </Box>

      {/* DATE */}

      <Box
        sx={{
          textAlign: "center",

          display: {
            xs: "none",
            sm: "block",
          },
        }}
      >
        {/* Gregorian Date */}

        <Typography
          sx={{
            fontSize: {
              sm: 16,
              md: 20,
              lg: 23,
              xl: 30,
            },

            fontWeight: 500,

            color: settings.theme.text,

            whiteSpace: "nowrap",
          }}
        >
          {clockDate}
        </Typography>

        {/* Hijri Date */}

        <Typography
          sx={{
            mt: 0.25,

            fontSize: {
              sm: 14,
              md: 17,
              lg: 20,
              xl: 26,
            },

            color: settings.theme.primary,

            fontWeight: 600,

            whiteSpace: "nowrap",
          }}
        >
          {toArabicDigits(date.hijri.day)} {date.hijri.month.ar}{" "}
          {toArabicDigits(date.hijri.year)} هـ
        </Typography>
      </Box>

      {/* WEATHER */}

      {weather && (
        <Box
          sx={{
            display: {
              xs: "none",
              sm: "flex",
            },

            alignItems: "center",

            gap: 0.75,

            px: {
              sm: 1.5,
              md: 2,
            },

            py: {
              sm: 0.5,
              md: 0.75,
            },

            borderRadius: 3,

            backgroundColor: "rgba(255,255,255,0.06)",

            border: "1px solid rgba(255,255,255,0.1)",

            whiteSpace: "nowrap",
          }}
        >
          <Typography
            sx={{
              fontSize: {
                sm: 22,
                md: 30,
                lg: 36,
                xl: 46,
              },

              lineHeight: 1,
            }}
          >
            {weatherCodeToIcon(weather.weatherCode, weather.isDay)}
          </Typography>

          <Typography
            sx={{
              fontSize: {
                sm: 18,
                md: 24,
                lg: 28,
                xl: 36,
              },

              fontWeight: 700,

              color: settings.theme.text,

              direction: "ltr",
            }}
          >
            {toArabicDigits(weather.temperature)}°
          </Typography>
        </Box>
      )}

      {/* CLOCK */}

      <Box
        sx={{
          textAlign: "left",

          minWidth: {
            xs: 140,
            md: 220,
            lg: 280,
            xl: 360,
          },
        }}
      >
        <Typography
          sx={{
            fontSize: {
              xs: 36,
              md: 52,
              lg: 68,
              xl: 88,
            },

            fontWeight: 800,

            lineHeight: 1,

            letterSpacing: 1,

            direction: "ltr",

            color: settings.theme.text,

            whiteSpace: "nowrap",
          }}
        >
          {time}
        </Typography>
      </Box>
    </Box>
  );
}

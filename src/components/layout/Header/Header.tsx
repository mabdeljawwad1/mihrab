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
          lg: 3.5,
          xl: 4,
        },
        direction: "rtl",
        mb: {
          xs: 1.5,
          md: 2,
          lg: 2.25,
          xl: 2.5,
        },
      }}
    >
      <IconButton
        onClick={onSettings}
        aria-label="الإعدادات"
        title="الإعدادات"
        sx={{
          width: {
            xs: 42,
            md: 54,
            lg: 58,
            xl: 64,
          },
          height: {
            xs: 42,
            md: 54,
            lg: 58,
            xl: 64,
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
              md: 34,
              lg: 38,
              xl: 42,
            },
          }}
        />
      </IconButton>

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
              md: 34,
              lg: 44,
              xl: 60,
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
              md: 18,
              lg: 21,
              xl: 25,
            },
            opacity: 0.6,
          }}
        >
          مواقيت الصلاة
        </Typography>
      </Box>

      <Box
        sx={{
          textAlign: "center",
          display: {
            xs: "none",
            sm: "block",
          },
        }}
      >
        <Typography
          sx={{
            fontSize: {
              sm: 16,
              md: 21,
              lg: 25,
              xl: 34,
            },
            fontWeight: 500,
            color: settings.theme.text,
            whiteSpace: "nowrap",
          }}
        >
          {clockDate}
        </Typography>

        <Typography
          sx={{
            mt: 0.25,
            fontSize: {
              sm: 14,
              md: 18,
              lg: 21,
              xl: 30,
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
              xl: 2.5,
            },
            py: {
              sm: 0.5,
              md: 0.75,
              xl: 1,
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
                xl: 48,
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
                md: 25,
                lg: 30,
                xl: 40,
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

      <Box
        sx={{
          textAlign: "left",
          minWidth: {
            xs: 140,
            md: 225,
            lg: 295,
            xl: 370,
          },
        }}
      >
        <Typography
          sx={{
            fontSize: {
              xs: 36,
              md: 54,
              lg: 70,
              xl: 88,
            },
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: 1,
            direction: "ltr",
            color: settings.theme.text,
            whiteSpace: "nowrap",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {time}
        </Typography>
      </Box>
    </Box>
  );
}

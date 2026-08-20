import { Box, IconButton, Typography } from "@mui/material";

import SettingsIcon from "@mui/icons-material/Settings";

import { useClock } from "../../../hooks/useClock";
import type { PrayerData } from "../../../types/prayer";
import { formatClockTime } from "../../../utils/time";
import { useSettings } from "../../../context/SettingsContext";

interface HeaderProps {
  date: PrayerData["date"];
  onSettings: () => void;
}

export default function Header({ date, onSettings }: HeaderProps) {
  const currentTime = useClock();

  const { settings } = useSettings();

  /*
   * الساعة
   * أرقام إنجليزية + ص / م
   */
  const time = formatClockTime(currentTime);

  /*
   * اليوم بالعربية
   */
  const weekday = new Intl.DateTimeFormat("ar-PS", {
    weekday: "long",
  }).format(currentTime);

  /*
   * الشهر بالعربية
   */
  const month = new Intl.DateTimeFormat("ar-PS", {
    month: "long",
  }).format(currentTime);

  /*
   * أرقام التاريخ بالإنجليزية
   */
  const day = currentTime.toLocaleDateString("en-US", {
    day: "2-digit",
  });

  const year = currentTime.toLocaleDateString("en-US", {
    year: "numeric",
  });

  const gregorianDate = `${weekday}، ${day} ${month} ${year}`;

  return (
    <Box
      component="header"
      sx={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 3,
        direction: "rtl",
        mb: 4,
      }}
    >
      {/* =========================
          زر الإعدادات
         ========================= */}

      <IconButton
        onClick={onSettings}
        aria-label="الإعدادات"
        title="الإعدادات"
        sx={{
          width: { xs: 44, md: 52 },
          height: { xs: 44, md: 52 },

          color: settings.theme.primary,

          opacity: 0.75,

          transition: "all 0.2s ease",

          "&:hover": {
            opacity: 1,
            backgroundColor: "rgba(255,255,255,0.08)",
            transform: "rotate(20deg)",
          },

          /*
           * مهم جدًا لـ Android TV
           * عند التنقل باستخدام الريموت
           */
          "&:focus-visible": {
            outline: `3px solid ${settings.theme.primary}`,
            outlineOffset: 4,
            opacity: 1,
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

      {/* =========================
          اسم المسجد
         ========================= */}

      <Box
        sx={{
          flex: 1,
          minWidth: 0,
        }}
      >
        <Typography
          sx={{
            fontSize: {
              xs: 24,
              md: 32,
              lg: 40,
            },

            fontWeight: 800,
            lineHeight: 1.2,

            color: settings.theme.text,
          }}
        >
          {settings.name}
        </Typography>

        <Typography
          sx={{
            mt: 0.5,

            fontSize: {
              xs: 14,
              md: 18,
            },

            opacity: 0.6,
          }}
        >
          مواقيت الصلاة
        </Typography>
      </Box>

      {/* =========================
          التاريخ
         ========================= */}

      <Box
        sx={{
          textAlign: "center",
          display: {
            xs: "none",
            md: "block",
          },
        }}
      >
        <Typography
          sx={{
            fontSize: {
              md: 18,
              lg: 22,
            },

            fontWeight: 500,

            color: settings.theme.text,
          }}
        >
          {gregorianDate}
        </Typography>

        <Typography
          sx={{
            mt: 0.5,

            fontSize: {
              md: 16,
              lg: 20,
            },

            color: settings.theme.primary,

            fontWeight: 600,
          }}
        >
          {date.hijri.day} {date.hijri.month.ar} {date.hijri.year} هـ
        </Typography>
      </Box>

      {/* =========================
          الساعة
         ========================= */}

      <Box
        sx={{
          minWidth: {
            xs: 150,
            md: 220,
            lg: 280,
          },

          textAlign: "left",
        }}
      >
        <Typography
          sx={{
            fontSize: {
              xs: 38,
              md: 52,
              lg: 68,
            },

            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: 2,

            direction: "ltr",

            color: settings.theme.text,
          }}
        >
          {time}
        </Typography>
      </Box>
    </Box>
  );
}

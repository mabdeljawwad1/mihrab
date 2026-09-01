import { Box, Typography } from "@mui/material";
import type { PrayerState } from "../../../hooks/usePrayerState";
import { formatPrayerTime } from "../../../utils/time";

interface PrayerModeProps {
  prayer: PrayerState;
  remainingSeconds: number;
}

function formatCountdown(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
    .toString()
    .padStart(2, "0")}`;
}

export default function PrayerMode({
  prayer,
  remainingSeconds,
}: PrayerModeProps) {
  return (
    <Box
      sx={{
        minHeight: "70vh",
        width: "100%",

        display: "flex",
        alignItems: "center",
        justifyContent: "center",

        direction: "rtl",
        textAlign: "center",

        px: 3,
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 900,

          display: "flex",
          flexDirection: "column",
          alignItems: "center",

          py: { xs: 6, md: 8, lg: 10 },
          px: { xs: 3, md: 6 },

          borderRadius: 6,

          backgroundColor: "rgba(15, 23, 42, 0.38)",

          border: "1px solid rgba(255,255,255,0.10)",

          backdropFilter: "blur(8px)",

          boxShadow: "0 20px 80px rgba(0,0,0,0.30)",
        }}
      >
        {/* الحالة */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,

            mb: 3,

            px: 3,
            py: 1,

            borderRadius: 999,

            backgroundColor: "rgba(34,197,94,0.12)",

            border: "1px solid rgba(34,197,94,0.30)",
          }}
        >
          <Box
            sx={{
              width: 9,
              height: 9,

              borderRadius: "50%",

              backgroundColor: "#22C55E",

              boxShadow: "0 0 14px rgba(34,197,94,0.8)",
            }}
          />

          <Typography
            sx={{
              fontSize: {
                xs: 16,
                md: 20,
                lg: 24,
              },

              fontWeight: 700,

              color: "#22C55E",
            }}
          >
            حان الآن
          </Typography>
        </Box>

        {/* اسم الصلاة */}
        <Typography
          sx={{
            fontSize: {
              xs: 52,
              sm: 68,
              md: 90,
              lg: 110,
            },

            fontWeight: 800,

            lineHeight: 1.1,

            letterSpacing: 1,

            mb: 3,

            textShadow: "0 0 35px rgba(34,197,94,0.20)",
          }}
        >
          {prayer.name}
        </Typography>

        {/* الوقت */}
        <Typography
          sx={{
            fontSize: {
              xs: 42,
              sm: 54,
              md: 70,
              lg: 82,
            },

            fontWeight: 700,

            lineHeight: 1,

            direction: "ltr",

            color: "#22C55E",

            textShadow: "0 0 30px rgba(34,197,94,0.35)",
          }}
        >
          {formatPrayerTime(prayer.time)}
        </Typography>
        <Typography
          sx={{ mt: 4, fontSize: { xs: 16, md: 20, lg: 24 }, opacity: 0.65 }}
        >
          متبقي على نهاية وقت الأذان
        </Typography>
        <Typography
          sx={{
            mt: 1,
            fontSize: { xs: 30, md: 40, lg: 48 },
            fontWeight: 700,
            direction: "ltr",
            color: "#22C55E",
          }}
        >
          {" "}
          {formatCountdown(remainingSeconds)}{" "}
        </Typography>

        {/* الرسالة */}
        <Typography
          sx={{
            mt: 4,

            fontSize: {
              xs: 16,
              md: 20,
              lg: 24,
            },

            fontWeight: 500,

            opacity: 0.65,
          }}
        >
          نسأل الله أن يتقبل منا ومنكم
        </Typography>
      </Box>
    </Box>
  );
}

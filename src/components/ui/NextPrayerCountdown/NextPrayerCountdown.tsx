import { Box, Typography } from "@mui/material";

interface NextPrayerCountdownProps {
  prayerName: string;
  prayerTime: string;
  remainingSeconds: number;
}

function formatCountdown(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export default function NextPrayerCountdown({
  prayerName,
  prayerTime,
  remainingSeconds,
}: NextPrayerCountdownProps) {
  return (
    <Box
      sx={{
        width: "100%",
        mb: 5,
        p: { xs: 3, md: 5 },
        borderRadius: 4,
        textAlign: "center",
        direction: "rtl",

        background:
          "linear-gradient(135deg, rgba(34,197,94,0.16), rgba(24,34,53,0.95))",

        border: "1px solid rgba(34,197,94,0.25)",

        boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
      }}
    >
      <Typography
        sx={{
          fontSize: { xs: 18, md: 24 },
          fontWeight: 500,
          opacity: 0.75,
          mb: 1,
        }}
      >
        الصلاة القادمة
      </Typography>

      <Typography
        sx={{
          fontSize: { xs: 42, md: 64 },
          fontWeight: 800,
          lineHeight: 1.1,
          mb: 1,
        }}
      >
        {prayerName}
      </Typography>

      <Typography
        sx={{
          fontSize: { xs: 28, md: 38 },
          fontWeight: 700,
          color: "#22C55E",
          direction: "ltr",
          mb: 2,
        }}
      >
        {prayerTime}
      </Typography>

      <Box
        sx={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          minWidth: { xs: 240, md: 360 },
          px: { xs: 3, md: 5 },
          py: { xs: 1.5, md: 2 },
          borderRadius: 3,
          backgroundColor: "rgba(0,0,0,0.25)",
        }}
      >
        <Typography
          sx={{
            fontSize: { xs: 38, md: 56 },
            fontWeight: 800,
            letterSpacing: 3,
            direction: "ltr",
          }}
        >
          {formatCountdown(remainingSeconds)}
        </Typography>
      </Box>

      <Typography
        sx={{
          mt: 1.5,
          fontSize: { xs: 14, md: 18 },
          opacity: 0.6,
        }}
      >
        متبقي على الأذان
      </Typography>
    </Box>
  );
}

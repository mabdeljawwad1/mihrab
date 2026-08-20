import { Box, Typography } from "@mui/material";

interface IqamaCountdownProps {
  prayerName: string;
  remainingSeconds: number;
  isIqamaTime: boolean;
}

function formatCountdown(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);

  const minutes = Math.floor((totalSeconds % 3600) / 60);

  const seconds = totalSeconds % 60;

  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export default function IqamaCountdown({
  prayerName,
  remainingSeconds,
  isIqamaTime,
}: IqamaCountdownProps) {
  return (
    <Box
      sx={{
        width: "100%",
        mt: 3,
        p: { xs: 2, md: 3 },

        borderRadius: 3,

        textAlign: "center",
        direction: "rtl",

        backgroundColor: isIqamaTime
          ? "rgba(34,197,94,0.18)"
          : "rgba(24,34,53,0.85)",

        border: isIqamaTime
          ? "2px solid #22C55E"
          : "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <Typography
        sx={{
          fontSize: { xs: 16, md: 20 },
          opacity: 0.7,
          mb: 0.5,
        }}
      >
        {isIqamaTime ? "حان وقت الإقامة" : `الإقامة — ${prayerName}`}
      </Typography>

      <Typography
        sx={{
          fontSize: { xs: 32, md: 46 },
          fontWeight: 800,
          color: "#22C55E",
          direction: "ltr",
          letterSpacing: 2,
        }}
      >
        {isIqamaTime ? "00:00:00" : formatCountdown(remainingSeconds)}
      </Typography>

      {!isIqamaTime && (
        <Typography
          sx={{
            mt: 0.5,
            fontSize: { xs: 13, md: 16 },
            opacity: 0.5,
          }}
        >
          متبقي على الإقامة
        </Typography>
      )}
    </Box>
  );
}

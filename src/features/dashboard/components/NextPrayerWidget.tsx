import { Paper, Typography } from "@mui/material";

export default function NextPrayerWidget() {
  return (
    <Paper
      sx={{
        mt: 3,
        p: 3,
        bgcolor: "#22C55E",
        color: "white",
      }}
    >
      <Typography fontWeight={700}>الصلاة القادمة</Typography>

      <Typography mt={2} fontSize={36} fontWeight={700}>
        المغرب
      </Typography>

      <Typography fontSize={28}>01:12:45</Typography>
    </Paper>
  );
}

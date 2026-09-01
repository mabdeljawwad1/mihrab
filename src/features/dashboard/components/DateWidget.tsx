import { Paper, Typography } from "@mui/material";

export default function DateWidget() {
  const today = new Date();

  return (
    <Paper
      sx={{
        mt: 4,
        p: 3,
        bgcolor: "rgba(255,255,255,.05)",
        backdropFilter: "blur(18px)",
      }}
    >
      <Typography fontSize={28} fontWeight={700}>
        {today.toLocaleDateString("ar-PS", {
          weekday: "long",
        })}
      </Typography>

      <Typography mt={2} fontSize={24}>
        {today.toLocaleDateString("ar-PS")}
      </Typography>
    </Paper>
  );
}

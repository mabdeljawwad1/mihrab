import { Paper, Typography } from "@mui/material";

export default function DateCard() {
  const today = new Date();

  return (
    <Paper
      sx={{
        p: 3,

        bgcolor: "rgba(255,255,255,.05)",

        backdropFilter: "blur(20px)",
      }}
    >
      <Typography fontWeight="bold">
        {today.toLocaleDateString("ar")}
      </Typography>
    </Paper>
  );
}

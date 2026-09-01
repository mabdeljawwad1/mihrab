import {
  Box,
  Typography,
} from "@mui/material";

interface Props {
  name: string;
  time: string;
  active?: boolean;
}

export default function PrayerRow({
  name,
  time,
  active = false,
}: Props) {
  return (
    <Box
      display="flex"
      justifyContent="space-between"
      alignItems="center"
      py={1.5}
      px={1}
      borderRadius={2}
      sx={{
        bgcolor: active
          ? "primary.main"
          : "transparent",

        color: active
          ? "white"
          : "inherit",
      }}
    >
      <Typography fontWeight={600}>
        {name}
      </Typography>

      <Typography fontWeight={700}>
        {time}
      </Typography>
    </Box>
  );
}
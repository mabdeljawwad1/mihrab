import { Typography } from "@mui/material";
import { useEffect, useState } from "react";

export default function DigitalClock() {
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setDate(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <Typography
      fontWeight={700}
      sx={{
        fontSize: {
          xs: 54,
          md: 82,
          lg: 110,
        },
        lineHeight: 1,
        textAlign: "center",
      }}
    >
      {date.toLocaleTimeString("en-GB")}
    </Typography>
  );
}

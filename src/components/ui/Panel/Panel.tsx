import { Paper } from "@mui/material";
import type { ReactNode } from "react";

import { useSettings } from "../../../context/SettingsContext";

interface PanelProps {
  children: ReactNode;
}

export default function Panel({ children }: PanelProps) {
  const { settings } = useSettings();

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,

        bgcolor: settings.theme.panel,

        border: "1px solid",
        borderColor: "rgba(255,255,255,0.08)",

        borderRadius: 4,

        height: "100%",
      }}
    >
      {children}
    </Paper>
  );
}

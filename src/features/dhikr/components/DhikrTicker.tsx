import { Box, Typography } from "@mui/material";
import { useEffect, useState } from "react";

import { useDhikr } from "../../../hooks/useDhikr";
import { useSettings } from "../../../context/SettingsContext";

export default function DhikrTicker() {
  const { settings } = useSettings();

  const { currentItem, isLoading } = useDhikr();

  const [visible, setVisible] = useState(true);

  /* =========================================================
     Fade when content changes
  ========================================================= */

  useEffect(() => {
    if (!currentItem) {
      return;
    }

    setVisible(false);

    const timeout = window.setTimeout(() => {
      setVisible(true);
    }, 150);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [currentItem?.id]);

  /* =========================================================
     Disabled
  ========================================================= */

  if (!settings.dhikr.enabled) {
    return null;
  }

  /* =========================================================
     Loading / Empty
  ========================================================= */

  if (isLoading || !currentItem) {
    return null;
  }

  /* =========================================================
     Render
  ========================================================= */

  return (
    <Box
      sx={{
        width: "100%",

        display: "flex",

        justifyContent: "center",

        direction: "rtl",

        pointerEvents: "none",

        flexShrink: 0,

        boxSizing: "border-box",

        px: {
          xs: 0,
          md: 1,
        },

        pb: {
          xs: 1,
          md: 1.5,
        },
      }}
    >
      <Box
        sx={{
          width: "100%",

          boxSizing: "border-box",

          minHeight: {
            xs: 58,
            md: 72,
          },

          px: {
            xs: 2,
            md: 4,
          },

          py: {
            xs: 1,
            md: 1.5,
          },

          display: "flex",

          alignItems: "center",

          justifyContent: "center",

          borderRadius: {
            xs: 2,
            md: 3,
          },

          backgroundColor: settings.dhikr.backgroundColor,

          overflow: "hidden",

          opacity: visible ? 1 : 0,

          transform: visible ? "translateY(0)" : "translateY(6px)",

          transition: "opacity 0.35s ease, transform 0.35s ease",
        }}
      >
        <Typography
          component="div"
          sx={{
            width: "100%",

            fontSize: {
              xs: settings.dhikr.fontSize * 0.75,

              md: settings.dhikr.fontSize,
            },

            color: settings.dhikr.textColor,

            fontWeight: 500,

            lineHeight: 1.8,

            textAlign: "center",

            wordBreak: "normal",

            overflowWrap: "break-word",

            whiteSpace: "normal",
          }}
        >
          <Box component="span">❖ {currentItem.text}</Box>

          {settings.dhikr.showSource && currentItem.source && (
            <Box
              component="span"
              sx={{
                mr: 2,

                opacity: 0.65,

                fontSize: "0.75em",

                whiteSpace: "nowrap",
              }}
            >
              — {currentItem.source}
            </Box>
          )}
        </Typography>
      </Box>
    </Box>
  );
}

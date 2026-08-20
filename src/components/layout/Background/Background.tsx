import { Box, Fade } from "@mui/material";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { useBackgroundImages } from "../../../context/BackgroundImagesContext";
import { useSettings } from "../../../context/SettingsContext";

interface BackgroundProps {
  children: ReactNode;
}

export default function Background({ children }: BackgroundProps) {
  const { images, isLoading } = useBackgroundImages();

  const { settings } = useSettings();

  const [currentIndex, setCurrentIndex] = useState(0);

  const [visible, setVisible] = useState(true);

  /* =========================================================
     Active Images
  ========================================================= */

  const activeImages = useMemo(() => {
    return [...images]
      .filter((image) => image.enabled)
      .sort((a, b) => a.order - b.order);
  }, [images]);

  /* =========================================================
     Keep Index Valid
  ========================================================= */

  useEffect(() => {
    if (currentIndex >= activeImages.length) {
      setCurrentIndex(0);
    }
  }, [activeImages.length, currentIndex]);

  /* =========================================================
     Rotate Background
  ========================================================= */

  useEffect(() => {
    if (activeImages.length <= 1) {
      return;
    }

    const interval = Math.max(settings.background.interval, 5) * 1000;

    const timer = window.setInterval(() => {
      setVisible(false);

      window.setTimeout(() => {
        setCurrentIndex((previous) => {
          return (previous + 1) % activeImages.length;
        });

        setVisible(true);
      }, 500);
    }, interval);

    return () => {
      window.clearInterval(timer);
    };
  }, [activeImages.length, settings.background.interval]);

  /* =========================================================
     Current Image
  ========================================================= */

  const currentImage = activeImages[currentIndex];

  /* =========================================================
     Background Styles
  ========================================================= */

  const backgroundStyle = currentImage?.url
    ? {
        backgroundImage: `url("${currentImage.url}")`,
        backgroundSize: "cover",
        backgroundPosition: settings.background.position,
        backgroundRepeat: "no-repeat",
      }
    : {};

  /* =========================================================
     Render
  ========================================================= */

  return (
    <Box
      sx={{
        position: "fixed",
        inset: 0,

        width: "100%",
        height: "100%",

        overflow: "hidden",

        bgcolor: settings.background.color,

        zIndex: 0,
      }}
    >
      {/* =====================================================
          Background Image
      ===================================================== */}

      {!isLoading && currentImage?.url && (
        <Fade in={visible} timeout={500}>
          <Box
            sx={{
              position: "absolute",
              inset: 0,

              width: "100%",
              height: "100%",

              ...backgroundStyle,
            }}
          />
        </Fade>
      )}

      {/* =====================================================
          Overlay
      ===================================================== */}

      <Box
        sx={{
          position: "absolute",
          inset: 0,

          width: "100%",
          height: "100%",

          backgroundColor: `rgba(0, 0, 0, ${settings.background.overlay})`,

          pointerEvents: "none",

          zIndex: 1,
        }}
      />

      {/* =====================================================
          Application
      ===================================================== */}

      <Box
        sx={{
          position: "relative",

          width: "100%",
          minHeight: "100%",

          zIndex: 2,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

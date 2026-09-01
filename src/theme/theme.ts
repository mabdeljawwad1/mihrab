import { createTheme } from "@mui/material/styles";
import { colors } from "./colors";

/**
 * نقاط الفصل مضبوطة لتشمل شاشات التلفاز الكبيرة (مثل 65 بوصة)
 * والتي تعمل عادة بدقة 1920×1080 أو 3840×2160.
 *
 * xl هنا تمثل شاشات Full HD / 4K الكبيرة حتى تحصل عناصر
 * الواجهة على تكبير إضافي بدلاً من التوقف عند مقاس "lg".
 */
export const theme = createTheme({
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1920,
    },
  },

  palette: {
    mode: "dark",

    primary: {
      main: colors.primary,
    },

    background: {
      default: colors.background,
      paper: colors.surface,
    },

    text: {
      primary: colors.text,
      secondary: colors.textSecondary,
    },
  },

  shape: {
    borderRadius: 16,
  },

  typography: {
    fontFamily: "Cairo, sans-serif",
  },
});

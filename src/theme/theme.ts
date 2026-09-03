import { createTheme } from "@mui/material/styles";
import { colors } from "./colors";

/**
 * نقاط الفصل مضبوطة لتشمل شاشات التلفاز الكبيرة
 * مثل شاشة 65 بوصة بدقة Full HD أو 4K.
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

    h1: {
      fontWeight: 800,
    },

    h2: {
      fontWeight: 800,
    },

    h3: {
      fontWeight: 800,
    },

    h4: {
      fontWeight: 800,
    },

    h5: {
      fontWeight: 700,
    },

    h6: {
      fontWeight: 700,
    },

    body1: {
      fontSize: "1rem",
    },

    body2: {
      fontSize: "0.95rem",
    },
  },

  components: {
    MuiTypography: {
      styleOverrides: {
        root: {
          fontFamily: "Cairo, sans-serif",
        },
      },
    },

    MuiButton: {
      styleOverrides: {
        root: {
          fontFamily: "Cairo, sans-serif",
          fontWeight: 700,
        },
      },
    },

    MuiTextField: {
      defaultProps: {
        variant: "outlined",
      },
    },
  },
});

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

import { SettingsProvider } from "./context/SettingsContext";
import { BackgroundImagesProvider } from "./context/BackgroundImagesContext";

import { ThemeProvider } from "@mui/material/styles";
import { CssBaseline } from "@mui/material";
import "./index.css";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { theme } from "./theme";

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />

        <SettingsProvider>
          <BackgroundImagesProvider>
            <App />
          </BackgroundImagesProvider>
        </SettingsProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);

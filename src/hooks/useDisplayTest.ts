import { useEffect, useState } from "react";

export type TestDisplayMode = "dashboard" | "adhan" | "iqama";

interface DisplayTestState {
  enabled: boolean;
  mode: TestDisplayMode;
  remainingSeconds: number;
}

const ADHAN_SECONDS = 20;
const IQAMA_SECONDS = 15;

export function useDisplayTest() {
  const [state, setState] = useState<DisplayTestState>({
    enabled: false,
    mode: "dashboard",
    remainingSeconds: 0,
  });

  useEffect(() => {
    if (!state.enabled) return;

    const interval = setInterval(() => {
      setState((current) => {
        if (current.remainingSeconds > 1) {
          return {
            ...current,
            remainingSeconds: current.remainingSeconds - 1,
          };
        }

        if (current.mode === "adhan") {
          return {
            enabled: true,
            mode: "iqama",
            remainingSeconds: IQAMA_SECONDS,
          };
        }

        if (current.mode === "iqama") {
          return {
            enabled: false,
            mode: "dashboard",
            remainingSeconds: 0,
          };
        }

        return current;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [state.enabled]);

  const startTest = () => {
    setState({
      enabled: true,
      mode: "adhan",
      remainingSeconds: ADHAN_SECONDS,
    });
  };

  return {
    ...state,
    startTest,
  };
}

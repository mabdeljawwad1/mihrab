import { useEffect, useState } from "react";

export function useClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  return now;
}

export function formatClockTime(
  date: Date,
  timeZone: string = "Asia/Hebron",
): string {
  return new Intl.DateTimeFormat("ar-PS", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatClockDate(
  date: Date,
  timeZone: string = "Asia/Hebron",
): string {
  return new Intl.DateTimeFormat("ar-PS", {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

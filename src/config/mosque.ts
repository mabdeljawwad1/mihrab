export const mosqueConfig = {
  name: "مسجد التقوى",
  city: "Tulkarm",
  country: "Palestine",

  background: {
    type: "image" as const,
    image: "/backgrounds/mosque.jpg",
    overlay: 0.18,
    position: "center",
  },
  theme: {
    primary: "#22C55E",
    text: "#FFFFFF",
    panel: "rgba(15, 23, 42, 0.42)",
  },
  display: { adhanDuration: 2, iqamaDuration: 5 },
  iqama: { Fajr: 20, Dhuhr: 20, Asr: 15, Maghrib: 15, Isha: 10 },
} as const;

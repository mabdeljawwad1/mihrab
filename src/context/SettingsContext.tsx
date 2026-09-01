import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export interface BackgroundImage {
  id: string;
  name: string;
}

/* =========================================================
   Location
========================================================= */

export interface LocationSettings {
  country: string;
  countryCode: string;
  city: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

/* =========================================================
   Dhikr Types
========================================================= */

export type DhikrCategory =
  | "general"
  | "morning"
  | "evening"
  | "afterPrayer"
  | "hadith";

export type DhikrScheduleTrigger = "always" | "afterIqama" | "timeRange";

export type PrayerName = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

export interface DhikrScheduleRule {
  id: string;

  enabled: boolean;

  name: string;

  category: DhikrCategory;

  trigger: DhikrScheduleTrigger;

  prayer?: PrayerName;

  /*
   * Used with timeRange.
   * Format: HH:mm
   */
  startTime?: string;

  /*
   * Used with timeRange.
   * Duration in minutes.
   */
  durationMinutes: number;

  /*
   * Used with afterIqama.
   *
   * The rule starts after the configured
   * iqama time for the selected prayer.
   */
  afterIqamaDurationMinutes: number;
}

/* =========================================================
   Dhikr Settings
========================================================= */

export interface DhikrSettings {
  enabled: boolean;

  contentType: "dhikr" | "hadith" | "mixed";

  interval: number;

  fontSize: number;

  height: number;

  textColor: string;

  backgroundColor: string;

  showSource: boolean;

  /*
   * Enabled categories.
   */
  categories: DhikrCategory[];

  /*
   * Optional automatic schedule.
   */
  scheduleEnabled: boolean;

  schedule: DhikrScheduleRule[];
}

/* =========================================================
   Mosque Settings
========================================================= */

export interface MosqueSettings {
  name: string;

  location: LocationSettings;

  background: {
    images: BackgroundImage[];

    interval: number;

    overlay: number;

    position: string;

    color: string;
  };

  theme: {
    primary: string;

    text: string;

    panel: string;
  };

  display: {
    adhanDuration: number;

    iqamaDisplayDuration: number;

    showIqamaInPrayerCards: boolean;
  };

  iqama: {
    Fajr: number;

    Dhuhr: number;

    Asr: number;

    Maghrib: number;

    Isha: number;
  };

  dhikr: DhikrSettings;
}

/* =========================================================
   Defaults
========================================================= */

export const DEFAULT_TIMEZONE = "Asia/Hebron";

export const DEFAULT_DHIKR_SCHEDULE: DhikrScheduleRule[] = [
  {
    id: "morning",
    enabled: true,
    name: "أذكار الصباح",
    category: "morning",
    trigger: "timeRange",
    startTime: "05:00",
    durationMinutes: 180,
    afterIqamaDurationMinutes: 0,
  },

  {
    id: "after-fajr-iqama",
    enabled: true,
    name: "أذكار ما بعد صلاة الفجر",
    category: "afterPrayer",
    trigger: "afterIqama",
    prayer: "Fajr",
    durationMinutes: 0,
    afterIqamaDurationMinutes: 15,
  },

  {
    id: "after-dhuhr-iqama",
    enabled: true,
    name: "أذكار ما بعد صلاة الظهر",
    category: "afterPrayer",
    trigger: "afterIqama",
    prayer: "Dhuhr",
    durationMinutes: 0,
    afterIqamaDurationMinutes: 15,
  },

  {
    id: "after-asr-iqama",
    enabled: true,
    name: "أذكار ما بعد صلاة العصر",
    category: "afterPrayer",
    trigger: "afterIqama",
    prayer: "Asr",
    durationMinutes: 0,
    afterIqamaDurationMinutes: 15,
  },

  {
    id: "evening",
    enabled: true,
    name: "أذكار المساء",
    category: "evening",
    trigger: "timeRange",
    startTime: "17:00",
    durationMinutes: 180,
    afterIqamaDurationMinutes: 0,
  },

  {
    id: "after-maghrib-iqama",
    enabled: true,
    name: "أذكار ما بعد صلاة المغرب",
    category: "afterPrayer",
    trigger: "afterIqama",
    prayer: "Maghrib",
    durationMinutes: 0,
    afterIqamaDurationMinutes: 15,
  },

  {
    id: "after-isha-iqama",
    enabled: true,
    name: "أذكار ما بعد صلاة العشاء",
    category: "afterPrayer",
    trigger: "afterIqama",
    prayer: "Isha",
    durationMinutes: 0,
    afterIqamaDurationMinutes: 15,
  },
];

const DEFAULT_SETTINGS: MosqueSettings = {
  name: "مسجدنا",

  location: {
    country: "فلسطين",
    countryCode: "PS",
    city: "طولكرم",
    latitude: 32.3086,
    longitude: 35.0286,
    timezone: DEFAULT_TIMEZONE,
  },

  background: {
    images: [],
    interval: 15 * 60,
    overlay: 0.18,
    position: "center",
    color: "#0F172A",
  },

  theme: {
    primary: "#22C55E",
    text: "#FFFFFF",
    panel: "rgba(15, 23, 42, 0.42)",
  },

  display: {
    adhanDuration: 2,
    iqamaDisplayDuration: 5,
    showIqamaInPrayerCards: true,
  },

  iqama: {
    Fajr: 20,
    Dhuhr: 15,
    Asr: 15,
    Maghrib: 10,
    Isha: 15,
  },

  dhikr: {
    enabled: true,

    contentType: "mixed",

    interval: 20,

    fontSize: 22,

    height: 64,

    textColor: "#FFFFFF",

    backgroundColor: "#0F172A",

    showSource: true,

    categories: ["general", "morning", "evening", "afterPrayer", "hadith"],

    scheduleEnabled: true,

    schedule: DEFAULT_DHIKR_SCHEDULE,
  },
};

/* =========================================================
   Storage
========================================================= */

const STORAGE_KEY = "mihrab-settings";

/* =========================================================
   Context
========================================================= */

interface SettingsContextValue {
  settings: MosqueSettings;

  updateSettings: (updates: Partial<MosqueSettings>) => void;

  updateLocation: (updates: Partial<LocationSettings>) => void;

  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

/* =========================================================
   Provider
========================================================= */

interface SettingsProviderProps {
  children: ReactNode;
}

export function SettingsProvider({ children }: SettingsProviderProps) {
  const [settings, setSettings] = useState<MosqueSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        return DEFAULT_SETTINGS;
      }

      const parsed = JSON.parse(saved);

      return {
        ...DEFAULT_SETTINGS,

        ...parsed,

        location: {
          ...DEFAULT_SETTINGS.location,
          ...(parsed.location ?? {}),

          timezone: parsed.location?.timezone || DEFAULT_TIMEZONE,
        },

        background: {
          ...DEFAULT_SETTINGS.background,
          ...(parsed.background ?? {}),
        },

        theme: {
          ...DEFAULT_SETTINGS.theme,
          ...(parsed.theme ?? {}),
        },

        display: {
          ...DEFAULT_SETTINGS.display,
          ...(parsed.display ?? {}),
        },

        iqama: {
          ...DEFAULT_SETTINGS.iqama,
          ...(parsed.iqama ?? {}),
        },

        dhikr: {
          ...DEFAULT_SETTINGS.dhikr,
          ...(parsed.dhikr ?? {}),

          categories: Array.isArray(parsed.dhikr?.categories)
            ? parsed.dhikr.categories
            : DEFAULT_SETTINGS.dhikr.categories,

          scheduleEnabled:
            parsed.dhikr?.scheduleEnabled ??
            DEFAULT_SETTINGS.dhikr.scheduleEnabled,

          schedule: Array.isArray(parsed.dhikr?.schedule)
            ? parsed.dhikr.schedule.map((rule: Partial<DhikrScheduleRule>) => ({
                durationMinutes: 5,
                afterIqamaDurationMinutes: 15,
                ...rule,
              }))
            : DEFAULT_DHIKR_SCHEDULE,
        },
      };
    } catch (error) {
      console.error("Failed to load MIHRAB settings:", error);

      return DEFAULT_SETTINGS;
    }
  });

  /* =======================================================
     Save
  ======================================================= */

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error("Failed to save MIHRAB settings:", error);
    }
  }, [settings]);

  /* =======================================================
     Update Settings
  ======================================================= */

  const updateSettings = (updates: Partial<MosqueSettings>) => {
    setSettings((current) => ({
      ...current,
      ...updates,
    }));
  };

  /* =======================================================
     Update Location
  ======================================================= */

  const updateLocation = (updates: Partial<LocationSettings>) => {
    setSettings((current) => ({
      ...current,

      location: {
        ...current.location,
        ...updates,
      },
    }));
  };

  /* =======================================================
     Reset
  ======================================================= */

  const resetSettings = () => {
    setSettings({
      ...DEFAULT_SETTINGS,

      dhikr: {
        ...DEFAULT_SETTINGS.dhikr,

        schedule: DEFAULT_DHIKR_SCHEDULE.map((rule) => ({ ...rule })),
      },
    });
  };

  /* =======================================================
     Context Value
  ======================================================= */

  const value = useMemo(
    () => ({
      settings,
      updateSettings,
      updateLocation,
      resetSettings,
    }),
    [settings],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

/* =========================================================
   Hook
========================================================= */

export function useSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error("useSettings must be used inside SettingsProvider");
  }

  return context;
}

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
   Dhikr Settings
========================================================= */

export interface DhikrSettings {
  enabled: boolean;

  contentType: "dhikr" | "hadith" | "mixed";

  // مدة عرض النص بالثواني
  interval: number;

  fontSize: number;

  textColor: string;

  backgroundColor: string;

  showSource: boolean;
}

/* =========================================================
   Mosque Settings
========================================================= */

export interface MosqueSettings {
  name: string;

  background: {
    images: BackgroundImage[];
    // مدة ظهور كل صورة بالثواني
    interval: number;

    // شفافية الطبقة فوق الصورة
    overlay: number;

    // موضع الصورة
    position: string;

    // لون الخلفية في حال عدم وجود صورة
    color: string;
  };

  theme: {
    primary: string;
    text: string;
    panel: string;
  };

  display: {
    adhanDuration: number;

    // مدة ظهور شاشة الإقامة بالثواني
    iqamaDisplayDuration: number;
    showIqamaInPrayerCards: boolean;
  };

  // مدة الانتظار من الأذان إلى الإقامة لكل صلاة بالدقائق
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
   Default Settings
========================================================= */

const DEFAULT_SETTINGS: MosqueSettings = {
  name: "مسجدنا",

  background: {
    images: [],

    // 15 دقيقة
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
    // مدة شاشة الأذان بالدقائق
    adhanDuration: 2,

    // مدة شاشة الإقامة بالثواني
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

    // تغيير النص كل 20 ثانية
    interval: 20,

    fontSize: 22,

    textColor: "#FFFFFF",

    backgroundColor: "rgba(15, 23, 42, 0.75)",

    showSource: true,
  },
};

/* =========================================================
   Storage
========================================================= */

const STORAGE_KEY = "mihrab-settings";

/* =========================================================
   Context Type
========================================================= */

interface SettingsContextValue {
  settings: MosqueSettings;

  updateSettings: (updates: Partial<MosqueSettings>) => void;

  resetSettings: () => void;
}

/* =========================================================
   Context
========================================================= */

const SettingsContext = createContext<SettingsContextValue | null>(null);

/* =========================================================
   Provider Props
========================================================= */

interface SettingsProviderProps {
  children: ReactNode;
}

/* =========================================================
   Provider
========================================================= */

export function SettingsProvider({ children }: SettingsProviderProps) {
  const [settings, setSettings] = useState<MosqueSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        return DEFAULT_SETTINGS;
      }

      const parsed = JSON.parse(saved);

      /*
       * دمج الإعدادات القديمة مع الإعدادات
       * الافتراضية حتى لا تتسبب إضافة
       * إعداد جديد في undefined.
       */

      return {
        ...DEFAULT_SETTINGS,

        ...parsed,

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
        },
      };
    } catch (error) {
      console.error("Failed to load MIHRAB settings:", error);

      return DEFAULT_SETTINGS;
    }
  });

  /* =======================================================
     Save Settings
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
     Reset Settings
  ======================================================= */

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  /* =======================================================
     Context Value
  ======================================================= */

  const value = useMemo(
    () => ({
      settings,
      updateSettings,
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

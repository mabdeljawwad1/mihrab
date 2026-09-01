import { Box, Typography } from "@mui/material";
import { useEffect, useMemo, useRef, useState } from "react";

import { useDhikr } from "../../../hooks/useDhikr";
import { useSettings } from "../../../context/SettingsContext";
import { usePrayerTimes } from "../../../hooks/usePrayerTimes";

/* =========================================================
   Types
========================================================= */

type PrayerName = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

type DhikrCategory =
  | "general"
  | "morning"
  | "evening"
  | "afterPrayer"
  | "hadith";

interface DhikrItemWithCategory {
  id?: string | number;
  text: string;
  source?: string;
  category?: DhikrCategory;
  type?: DhikrCategory | "dhikr" | "hadith";
}

/* =========================================================
   Helpers
========================================================= */

function getMinutesFromTime(value?: string): number | null {
  if (!value) return null;

  const match = value.match(/^(\d{1,2}):(\d{2})/);

  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return null;
  }

  return hours * 60 + minutes;
}

function getCurrentMinutes(date: Date, timeZone: string): number {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);

    const hour = Number(parts.find((part) => part.type === "hour")?.value) || 0;

    const minute =
      Number(parts.find((part) => part.type === "minute")?.value) || 0;

    return hour * 60 + minute;
  } catch {
    const hours = date.getHours();
    const minutes = date.getMinutes();

    return hours * 60 + minutes;
  }
}

function isWithinRange(
  current: number,
  start: number,
  duration: number,
): boolean {
  const safeDuration = Math.max(0, duration);
  const end = start + safeDuration;

  if (end < 24 * 60) {
    return current >= start && current < end;
  }

  return current >= start || current < end - 24 * 60;
}

/* =========================================================
   Component
========================================================= */

export default function DhikrTicker() {
  const { settings } = useSettings();

  const { currentItem, isLoading } = useDhikr();

  const { data: prayerData } = usePrayerTimes();

  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  const [visible, setVisible] = useState(true);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [scrollDistance, setScrollDistance] = useState(0);

  const [now, setNow] = useState(() => new Date());

  /* =========================================================
     Clock
  ========================================================= */

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  /* =========================================================
     Current schedule
  ========================================================= */

  const activeCategories = useMemo(() => {
    const dhikr = settings.dhikr;

    if (!dhikr.scheduleEnabled) {
      return dhikr.categories;
    }

    const currentMinutes = getCurrentMinutes(now, settings.location.timezone);

    const activeRules = dhikr.schedule.filter((rule) => {
      if (!rule.enabled) {
        return false;
      }

      if (rule.trigger === "always") {
        return true;
      }

      if (rule.trigger === "timeRange") {
        const start = getMinutesFromTime(rule.startTime);

        if (start === null) {
          return false;
        }

        return isWithinRange(currentMinutes, start, rule.durationMinutes);
      }

      if (rule.trigger === "afterIqama") {
        if (!rule.prayer) {
          return false;
        }

        const prayerKey = rule.prayer as PrayerName;

        const prayerTime = prayerData?.timings?.[prayerKey];

        const prayerMinutes = getMinutesFromTime(prayerTime);

        if (prayerMinutes === null) {
          return false;
        }

        const iqamaMinutes = prayerMinutes + (settings.iqama[prayerKey] ?? 0);

        return isWithinRange(
          currentMinutes,
          iqamaMinutes,
          rule.afterIqamaDurationMinutes,
        );
      }

      return false;
    });

    /*
     * إذا لم توجد قاعدة نشطة، استخدم الفئات
     * المحددة في الإعدادات.
     */
    if (activeRules.length === 0) {
      return dhikr.categories;
    }

    return Array.from(new Set(activeRules.map((rule) => rule.category)));
  }, [
    now,
    prayerData,
    settings.dhikr,
    settings.iqama,
    settings.location.timezone,
  ]);

  /* =========================================================
     Current item
  ========================================================= */

  const item = currentItem as DhikrItemWithCategory | null;

  const itemCategory =
    item?.category ??
    (item?.type === "hadith"
      ? "hadith"
      : item?.type === "dhikr"
        ? "general"
        : undefined);

  const isCategoryAllowed =
    !itemCategory ||
    activeCategories.length === 0 ||
    activeCategories.includes(itemCategory);

  /* =========================================================
     Fade when item changes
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
     Measure text
  ========================================================= */

  useEffect(() => {
    const container = containerRef.current;
    const text = textRef.current;

    if (!container || !text || !currentItem) {
      return;
    }

    const measure = () => {
      /*
       * لا نعتمد على scrollWidth للعنصر نفسه.
       * نقيس العرض الحقيقي للمحتوى.
       */
      const containerWidth = container.clientWidth;
      const textWidth = text.scrollWidth;

      const overflow = textWidth > containerWidth + 2;

      setIsOverflowing(overflow);

      if (overflow) {
        setScrollDistance(Math.max(0, textWidth - containerWidth));
      } else {
        setScrollDistance(0);
      }
    };

    const timer = window.setTimeout(measure, 100);

    window.addEventListener("resize", measure);

    let resizeObserver: ResizeObserver | null = null;

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(container);
      resizeObserver.observe(text);
    }

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", measure);

      resizeObserver?.disconnect();
    };
  }, [
    currentItem?.id,
    currentItem?.text,
    currentItem?.source,
    settings.dhikr.fontSize,
    settings.dhikr.showSource,
    settings.dhikr.height,
  ]);

  /* =========================================================
     Disabled
  ========================================================= */

  if (!settings.dhikr.enabled) {
    return null;
  }

  /* =========================================================
     Loading / invalid content
  ========================================================= */

  if (isLoading) {
    return null;
  }

  if (!currentItem) {
    return null;
  }

  if (!isCategoryAllowed) {
    return null;
  }

  /* =========================================================
     Animation
  ========================================================= */

  const animationDuration = Math.min(35, Math.max(14, scrollDistance / 45));

  /* =========================================================
     Render
  ========================================================= */

  return (
    <Box
      sx={{
        position: "fixed",

        left: 0,
        right: 0,
        bottom: 0,

        width: "100%",

        zIndex: 9999,

        boxSizing: "border-box",

        px: {
          xs: 1,
          sm: 1.5,
          md: 2,
        },

        pb: {
          xs: 1,
          md: 1.5,
        },

        direction: "rtl",

        pointerEvents: "none",
      }}
    >
      <Box
        ref={containerRef}
        sx={{
          width: "100%",

          height: {
            xs: Math.max(48, settings.dhikr.height * 0.8),
            md: settings.dhikr.height,
          },

          boxSizing: "border-box",

          px: {
            xs: 2,
            sm: 3,
            md: 4,
          },

          borderRadius: {
            xs: 2,
            md: 3,
          },

          backgroundColor: settings.dhikr.backgroundColor,

          display: "flex",

          alignItems: "center",

          overflow: "hidden",

          opacity: visible ? 1 : 0,

          transform: visible ? "translateY(0)" : "translateY(6px)",

          transition: "opacity 0.35s ease, transform 0.35s ease",

          boxShadow: "0 -4px 20px rgba(0,0,0,0.18)",
        }}
      >
        <Box
          sx={{
            width: "100%",
            overflow: "hidden",
            position: "relative",
          }}
        >
          <Box
            ref={textRef}
            sx={{
              display: "inline-flex",

              alignItems: "center",

              width: "max-content",

              minWidth: "100%",

              direction: "rtl",

              whiteSpace: "nowrap",

              fontSize: {
                xs: Math.max(14, settings.dhikr.fontSize * 0.7),
                md: settings.dhikr.fontSize,
              },

              color: settings.dhikr.textColor,

              fontWeight: 500,

              lineHeight: 1.2,

              justifyContent: isOverflowing ? "flex-start" : "center",

              ...(isOverflowing && {
                animation:
                  "mihrab-dhikr-ticker " +
                  `${animationDuration}s ` +
                  "linear infinite",

                "@keyframes mihrab-dhikr-ticker": {
                  "0%": {
                    transform: "translateX(0)",
                  },

                  "12%": {
                    transform: "translateX(0)",
                  },

                  "82%": {
                    transform: `translateX(${scrollDistance}px)`,
                  },

                  "94%": {
                    transform: `translateX(${scrollDistance}px)`,
                  },

                  "100%": {
                    transform: "translateX(0)",
                  },
                },
              }),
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
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

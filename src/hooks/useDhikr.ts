import { useEffect, useState } from "react";
import { fetchDhikr, type DhikrItem } from "../services/dhikrService";
import { useSettings } from "../context/SettingsContext";

export function useDhikr() {
  const { settings } = useSettings();

  const [items, setItems] = useState<DhikrItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  /*
   * تحميل الأذكار
   */
  useEffect(() => {
    let mounted = true;

    async function load() {
      setIsLoading(true);

      const data = await fetchDhikr();

      if (mounted) {
        setItems(data);
        setCurrentIndex(0);
        setIsLoading(false);
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, []);

  /*
   * فلترة المحتوى حسب إعدادات المستخدم
   */
  const filteredItems = items.filter((item) => {
    if (settings.dhikr.contentType === "mixed") {
      return true;
    }

    return item.type === settings.dhikr.contentType;
  });

  /*
   * تغيير النص
   */
  useEffect(() => {
    if (!settings.dhikr.enabled) {
      return;
    }

    if (filteredItems.length <= 1) {
      return;
    }

    const interval = setInterval(() => {
      setCurrentIndex((current) => {
        return (current + 1) % filteredItems.length;
      });
    }, settings.dhikr.interval * 1000);

    return () => clearInterval(interval);
  }, [settings.dhikr.enabled, settings.dhikr.interval, filteredItems.length]);

  /*
   * تصحيح index إذا تغيرت القائمة
   */
  useEffect(() => {
    if (currentIndex >= filteredItems.length && filteredItems.length > 0) {
      setCurrentIndex(0);
    }
  }, [currentIndex, filteredItems.length]);

  const currentItem =
    filteredItems.length > 0 ? filteredItems[currentIndex] : null;

  return {
    currentItem,
    items: filteredItems,
    isLoading,
  };
}

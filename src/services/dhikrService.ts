export interface DhikrItem {
  id: string;
  text: string;
  source?: string;
  type: "dhikr" | "hadith";
}

const FALLBACK_DHIKR: DhikrItem[] = [
  {
    id: "fallback-1",
    text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    source: "ذكر",
    type: "dhikr",
  },
  {
    id: "fallback-2",
    text: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
    source: "ذكر",
    type: "dhikr",
  },
  {
    id: "fallback-3",
    text: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ",
    source: "ذكر",
    type: "dhikr",
  },
];

export async function fetchDhikr(): Promise<DhikrItem[]> {
  try {
    const response = await fetch("https://api.islamic.app/v1/dhikr/morning");

    if (!response.ok) {
      throw new Error(`Dhikr API error: ${response.status}`);
    }

    const result = await response.json();

    /*
     * نحاول قراءة البيانات القادمة من API
     */
    const items = Array.isArray(result?.data?.duas) ? result.data.duas : [];

    const mapped: DhikrItem[] = items
      .map((item: any, index: number) => ({
        id: String(item.id ?? item.number ?? index),
        text: item.ar?.text ?? item.text ?? "",
        source: item.category?.ar ?? item.category ?? undefined,
        type: "dhikr" as const,
      }))
      .filter((item: DhikrItem) => item.text.length > 0);

    return mapped.length > 0 ? mapped : FALLBACK_DHIKR;
  } catch (error) {
    console.error("Failed to fetch dhikr:", error);

    /*
     * في حالة انقطاع الإنترنت
     * يبقى الشريط يعمل بمحتوى محلي
     */
    return FALLBACK_DHIKR;
  }
}

import axios from "axios";

/**
 * خدمة البحث عن الدول والمدن
 *
 * تستخدم واجهة Open-Meteo المجانية للبحث الجغرافي
 * (لا تحتاج مفتاح API).
 */

const geoApi = axios.create({
  baseURL: "https://geocoding-api.open-meteo.com/v1",
  timeout: 10000,
});

export interface CityResult {
  id: number;
  name: string;
  country: string;
  countryCode: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

interface GeocodingApiResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

interface GeocodingApiResponse {
  results?: GeocodingApiResult[];
}

/**
 * قائمة ثابتة بالدول (بالعربية والإنجليزية) مع رمز الدولة ISO-2
 * تُستخدم لتعبئة قائمة اختيار الدولة، والفلترة عند البحث عن المدن.
 */
export const COUNTRIES: { code: string; nameAr: string; nameEn: string }[] = [
  { code: "PS", nameAr: "فلسطين", nameEn: "Palestine" },
  { code: "JO", nameAr: "الأردن", nameEn: "Jordan" },
  { code: "SA", nameAr: "السعودية", nameEn: "Saudi Arabia" },
  { code: "AE", nameAr: "الإمارات", nameEn: "United Arab Emirates" },
  { code: "EG", nameAr: "مصر", nameEn: "Egypt" },
  { code: "IQ", nameAr: "العراق", nameEn: "Iraq" },
  { code: "SY", nameAr: "سوريا", nameEn: "Syria" },
  { code: "LB", nameAr: "لبنان", nameEn: "Lebanon" },
  { code: "KW", nameAr: "الكويت", nameEn: "Kuwait" },
  { code: "QA", nameAr: "قطر", nameEn: "Qatar" },
  { code: "BH", nameAr: "البحرين", nameEn: "Bahrain" },
  { code: "OM", nameAr: "عمان", nameEn: "Oman" },
  { code: "YE", nameAr: "اليمن", nameEn: "Yemen" },
  { code: "LY", nameAr: "ليبيا", nameEn: "Libya" },
  { code: "TN", nameAr: "تونس", nameEn: "Tunisia" },
  { code: "DZ", nameAr: "الجزائر", nameEn: "Algeria" },
  { code: "MA", nameAr: "المغرب", nameEn: "Morocco" },
  { code: "SD", nameAr: "السودان", nameEn: "Sudan" },
  { code: "TR", nameAr: "تركيا", nameEn: "Turkey" },
  { code: "MY", nameAr: "ماليزيا", nameEn: "Malaysia" },
  { code: "ID", nameAr: "إندونيسيا", nameEn: "Indonesia" },
  { code: "PK", nameAr: "باكستان", nameEn: "Pakistan" },
  { code: "GB", nameAr: "بريطانيا", nameEn: "United Kingdom" },
  { code: "US", nameAr: "الولايات المتحدة", nameEn: "United States" },
  { code: "DE", nameAr: "ألمانيا", nameEn: "Germany" },
  { code: "FR", nameAr: "فرنسا", nameEn: "France" },
  { code: "CA", nameAr: "كندا", nameEn: "Canada" },
];

/**
 * البحث عن المدن حسب الاسم، مع إمكانية الفلترة حسب رمز الدولة
 */
export async function searchCities(
  query: string,
  countryCode?: string,
): Promise<CityResult[]> {
  if (!query || query.trim().length < 2) {
    return [];
  }

  try {
    const response = await geoApi.get<GeocodingApiResponse>("/search", {
      params: {
        name: query.trim(),
        count: 10,
        language: "ar",
        format: "json",
      },
    });

    const results = response.data.results ?? [];

    const mapped: CityResult[] = results.map((item) => ({
      id: item.id,
      name: item.name,
      country: item.country ?? "",
      countryCode: item.country_code ?? "",
      admin1: item.admin1,
      latitude: item.latitude,
      longitude: item.longitude,
      timezone: item.timezone ?? "auto",
    }));

    if (countryCode) {
      const filtered = mapped.filter(
        (item) => item.countryCode?.toUpperCase() === countryCode.toUpperCase(),
      );

      // إن لم توجد نتائج ضمن الدولة المحددة، أعد كل النتائج بدل قائمة فارغة
      return filtered.length > 0 ? filtered : mapped;
    }

    return mapped;
  } catch (error) {
    console.error("MIHRAB Geocoding API ERROR:", error);
    return [];
  }
}

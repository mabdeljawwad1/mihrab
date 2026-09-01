import axios from "axios";

/**
 * خدمة الطقس المحلي
 *
 * تستخدم واجهة Open-Meteo المجانية (لا تحتاج مفتاح API)
 * لجلب درجة الحرارة الحالية بناءً على الإحداثيات.
 */

const weatherApi = axios.create({
  baseURL: "https://api.open-meteo.com/v1",
  timeout: 10000,
});

export interface WeatherData {
  temperature: number;
  weatherCode: number;
  isDay: boolean;
}

interface WeatherApiResponse {
  current?: {
    temperature_2m: number;
    weather_code: number;
    is_day: number;
  };
}

export async function getCurrentWeather(
  latitude: number,
  longitude: number,
): Promise<WeatherData> {
  const response = await weatherApi.get<WeatherApiResponse>("/forecast", {
    params: {
      latitude,
      longitude,
      current: "temperature_2m,weather_code,is_day",
      timezone: "auto",
    },
  });

  const current = response.data.current;

  if (!current) {
    throw new Error("لا توجد بيانات طقس متاحة");
  }

  return {
    temperature: Math.round(current.temperature_2m),
    weatherCode: current.weather_code,
    isDay: current.is_day === 1,
  };
}

/**
 * تحويل رمز حالة الطقس (WMO) إلى إيموجي مناسب
 */
export function weatherCodeToIcon(code: number, isDay: boolean): string {
  if (code === 0) return isDay ? "☀️" : "🌙";
  if (code === 1 || code === 2) return isDay ? "🌤️" : "☁️";
  if (code === 3) return "☁️";
  if (code === 45 || code === 48) return "🌫️";
  if (code >= 51 && code <= 57) return "🌦️";
  if (code >= 61 && code <= 67) return "🌧️";
  if (code >= 71 && code <= 77) return "🌨️";
  if (code >= 80 && code <= 82) return "🌧️";
  if (code >= 85 && code <= 86) return "🌨️";
  if (code >= 95) return "⛈️";
  return "🌡️";
}

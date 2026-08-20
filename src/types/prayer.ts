export interface PrayerTimes {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

export interface HijriDate {
  day: string;
  month: {
    ar: string;
    en: string;
  };
  year: string;
}

export interface GregorianDate {
  date: string;
}

export interface PrayerData {
  timings: PrayerTimes;

  date: {
    hijri: HijriDate;
    gregorian: GregorianDate;
  };

  meta: {
    timezone: string;
  };
}

export interface PrayerResponse {
  data: PrayerData;
}

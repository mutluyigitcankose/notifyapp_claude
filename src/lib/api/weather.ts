import { z } from "zod";

const OPEN_METEO_BASE = "https://api.open-meteo.com/v1";

const weatherResponseSchema = z.object({
  current: z.object({
    time: z.string(),
    temperature_2m: z.number(),
    relative_humidity_2m: z.number(),
    apparent_temperature: z.number(),
    weather_code: z.number(),
    wind_speed_10m: z.number(),
    wind_direction_10m: z.number(),
  }),
  daily: z.object({
    time: z.array(z.string()),
    temperature_2m_max: z.array(z.number()),
    temperature_2m_min: z.array(z.number()),
    weather_code: z.array(z.number()),
    precipitation_probability_max: z.array(z.number().nullable()),
    sunrise: z.array(z.string()),
    sunset: z.array(z.string()),
  }),
});

export type WeatherData = z.infer<typeof weatherResponseSchema>;

// WMO Weather interpretation codes mapping
export const weatherCodes: Record<number, { label: string; icon: string }> = {
  0: { label: "Açık", icon: "sun" },
  1: { label: "Çoğunlukla Açık", icon: "sun" },
  2: { label: "Parçalı Bulutlu", icon: "cloud-sun" },
  3: { label: "Kapalı", icon: "cloud" },
  45: { label: "Sisli", icon: "cloud-fog" },
  48: { label: "Kırağılı Sis", icon: "cloud-fog" },
  51: { label: "Hafif Çisenti", icon: "cloud-drizzle" },
  53: { label: "Orta Çisenti", icon: "cloud-drizzle" },
  55: { label: "Yoğun Çisenti", icon: "cloud-drizzle" },
  61: { label: "Hafif Yağmur", icon: "cloud-rain" },
  63: { label: "Orta Yağmur", icon: "cloud-rain" },
  65: { label: "Şiddetli Yağmur", icon: "cloud-rain" },
  71: { label: "Hafif Kar", icon: "snowflake" },
  73: { label: "Orta Kar", icon: "snowflake" },
  75: { label: "Yoğun Kar", icon: "snowflake" },
  77: { label: "Kar Taneleri", icon: "snowflake" },
  80: { label: "Hafif Sağanak", icon: "cloud-rain" },
  81: { label: "Orta Sağanak", icon: "cloud-rain" },
  82: { label: "Şiddetli Sağanak", icon: "cloud-rain" },
  85: { label: "Hafif Kar Sağanağı", icon: "snowflake" },
  86: { label: "Yoğun Kar Sağanağı", icon: "snowflake" },
  95: { label: "Gök Gürültülü Fırtına", icon: "cloud-lightning" },
  96: { label: "Dolu ile Fırtına", icon: "cloud-lightning" },
  99: { label: "Şiddetli Dolu Fırtınası", icon: "cloud-lightning" },
};

export async function fetchWeather(
  latitude: number = 41.0082,
  longitude: number = 28.9784 // Istanbul default
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m",
    daily:
      "temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,sunrise,sunset",
    timezone: "Europe/Istanbul",
    forecast_days: "7",
  });

  const response = await fetch(`${OPEN_METEO_BASE}/forecast?${params}`, {
    signal: AbortSignal.timeout(10000),
    next: { revalidate: 1800 }, // 30 min cache
  });

  if (!response.ok) {
    throw new Error(`Open-Meteo API error: ${response.status}`);
  }

  const raw = await response.json();
  return weatherResponseSchema.parse(raw);
}

"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch } from "@/hooks/use-fetch";
import { weatherCodes } from "@/lib/api/weather";
import type { WeatherData } from "@/types";
import {
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  CloudDrizzle,
  CloudSun,
  Snowflake,
  Wind,
  Droplets,
  Thermometer,
} from "lucide-react";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  sun: Sun,
  cloud: Cloud,
  "cloud-rain": CloudRain,
  "cloud-snow": CloudSnow,
  "cloud-lightning": CloudLightning,
  "cloud-fog": CloudFog,
  "cloud-drizzle": CloudDrizzle,
  "cloud-sun": CloudSun,
  snowflake: Snowflake,
};

function WeatherIcon({
  code,
  className,
}: {
  code: number;
  className?: string;
}) {
  const info = weatherCodes[code] || weatherCodes[0];
  const Icon = iconMap[info.icon] || Sun;
  return <Icon className={className} />;
}

export function WeatherWidget() {
  const { data, loading, error } = useFetch<WeatherData>("/api/weather");

  if (loading) {
    return (
      <Card className="card-hover">
        <CardHeader>
          <CardTitle>Hava Durumu</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card className="card-hover">
        <CardHeader>
          <CardTitle>Hava Durumu</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-[var(--muted-foreground)]">
            Hava durumu yüklenemedi
          </p>
        </CardContent>
      </Card>
    );
  }

  const current = data.current;
  const daily = data.daily;
  const weatherInfo = weatherCodes[current.weather_code] || weatherCodes[0];

  return (
    <Card className="card-hover overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Hava Durumu</span>
          <span className="text-xs font-normal">İstanbul</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Current Weather */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 p-3">
              <WeatherIcon
                code={current.weather_code}
                className="h-10 w-10 text-blue-400"
              />
            </div>
            <div>
              <p className="text-3xl font-bold tracking-tight">
                {Math.round(current.temperature_2m)}°
              </p>
              <p className="text-sm text-[var(--muted-foreground)]">
                {weatherInfo.label}
              </p>
            </div>
          </div>
          <div className="text-right text-xs text-[var(--muted-foreground)] space-y-1">
            <div className="flex items-center gap-1 justify-end">
              <Thermometer className="h-3 w-3" />
              <span>Hissedilen {Math.round(current.apparent_temperature)}°</span>
            </div>
            <div className="flex items-center gap-1 justify-end">
              <Wind className="h-3 w-3" />
              <span>{Math.round(current.wind_speed_10m)} km/s</span>
            </div>
            <div className="flex items-center gap-1 justify-end">
              <Droplets className="h-3 w-3" />
              <span>%{current.relative_humidity_2m}</span>
            </div>
          </div>
        </div>

        {/* 7-day forecast */}
        <div className="grid grid-cols-7 gap-1 pt-3 border-t border-[var(--border)]">
          {daily.time.slice(0, 7).map((date, i) => {
            const dayName = new Date(date).toLocaleDateString("tr-TR", {
              weekday: "short",
            });
            return (
              <div key={date} className="flex flex-col items-center gap-1 py-1">
                <span className="text-[10px] text-[var(--muted-foreground)] uppercase">
                  {i === 0 ? "Bugün" : dayName}
                </span>
                <WeatherIcon
                  code={daily.weather_code[i]}
                  className="h-4 w-4 text-[var(--muted-foreground)]"
                />
                <div className="flex gap-0.5 text-[10px]">
                  <span className="font-medium">
                    {Math.round(daily.temperature_2m_max[i])}°
                  </span>
                  <span className="text-[var(--muted-foreground)]">
                    {Math.round(daily.temperature_2m_min[i])}°
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

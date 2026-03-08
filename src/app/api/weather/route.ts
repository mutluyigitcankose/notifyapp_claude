import { NextRequest, NextResponse } from "next/server";
import { fetchWeather } from "@/lib/api/weather";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

// GET /api/weather?lat=41.0082&lon=28.9784
export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`weather:get:${ip}`, 30);
  if (!success) {
    return NextResponse.json({ error: "Rate limit" }, { status: 429 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const lat = parseFloat(searchParams.get("lat") || "41.0082");
    const lon = parseFloat(searchParams.get("lon") || "28.9784");

    if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      return NextResponse.json({ error: "Geçersiz koordinat" }, { status: 400 });
    }

    const weather = await fetchWeather(lat, lon);
    return NextResponse.json(weather);
  } catch (error) {
    console.error("Weather API error:", error);
    return NextResponse.json(
      { error: "Hava durumu alınamadı" },
      { status: 500 }
    );
  }
}

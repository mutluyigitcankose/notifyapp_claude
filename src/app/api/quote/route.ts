import { NextRequest, NextResponse } from "next/server";
import { fetchDailyQuote } from "@/lib/api/quotes";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

// GET /api/quote
export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`quote:get:${ip}`, 20);
  if (!success) {
    return NextResponse.json({ error: "Rate limit" }, { status: 429 });
  }

  try {
    const quote = await fetchDailyQuote();
    return NextResponse.json(quote);
  } catch (error) {
    console.error("Quote API error:", error);
    return NextResponse.json(
      { error: "Söz alınamadı" },
      { status: 500 }
    );
  }
}

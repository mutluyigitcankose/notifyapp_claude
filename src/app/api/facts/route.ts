import { NextRequest, NextResponse } from "next/server";
import { fetchFunFact } from "@/lib/api/news";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

// GET /api/facts
export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`facts:get:${ip}`, 20);
  if (!success) {
    return NextResponse.json({ error: "Rate limit" }, { status: 429 });
  }

  try {
    const fact = await fetchFunFact();
    return NextResponse.json(fact);
  } catch (error) {
    console.error("Facts API error:", error);
    return NextResponse.json(
      { error: "Bilgi alınamadı" },
      { status: 500 }
    );
  }
}

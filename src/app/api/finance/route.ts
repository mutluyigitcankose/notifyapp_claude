import { NextRequest, NextResponse } from "next/server";
import { fetchCryptoPrices, fetchExchangeRates } from "@/lib/api/finance";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

// GET /api/finance?type=crypto|forex|all
export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`finance:get:${ip}`, 20);
  if (!success) {
    return NextResponse.json({ error: "Rate limit" }, { status: 429 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "all";

    let crypto = null;
    let forex = null;

    if (type === "crypto" || type === "all") {
      crypto = await fetchCryptoPrices();
    }

    if (type === "forex" || type === "all") {
      forex = await fetchExchangeRates();
    }

    return NextResponse.json({
      crypto,
      forex,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Finance API error:", error);
    return NextResponse.json(
      { error: "Finans verileri alınamadı" },
      { status: 500 }
    );
  }
}

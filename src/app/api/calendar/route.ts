import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`calendar:get:${ip}`, 60);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month") ? parseInt(searchParams.get("month")!) : undefined;
  const year = searchParams.get("year") ? parseInt(searchParams.get("year")!) : undefined;

  return NextResponse.json(store.getCalendarEvents(month, year));
}

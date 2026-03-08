import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`dashboard:get:${ip}`, 30);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  return NextResponse.json(store.getStats());
}

import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`labels:get:${ip}`, 60);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  return NextResponse.json(store.getLabels());
}

export async function POST(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`labels:post:${ip}`, 20);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  try {
    const body = await request.json();
    if (!body.name || !body.color) {
      return NextResponse.json({ error: "Ad ve renk gerekli" }, { status: 400 });
    }
    const label = store.addLabel({ name: body.name, color: body.color });
    return NextResponse.json(label, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Etiket oluşturulamadı" }, { status: 500 });
  }
}

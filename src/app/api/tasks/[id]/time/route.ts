import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { logTimeSchema, idParamSchema } from "@/lib/security/validate";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`task:time:${ip}`, 30);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  try {
    const parsed = idParamSchema.parse({ id });
    const body = await request.json();
    const validated = logTimeSchema.parse(body);
    const task = store.logTime(parsed.id, validated.minutes);
    if (!task) return NextResponse.json({ error: "Görev bulunamadı" }, { status: 404 });
    return NextResponse.json(task);
  } catch (error: any) {
    if (error.name === "ZodError") return NextResponse.json({ error: "Geçersiz veri" }, { status: 400 });
    return NextResponse.json({ error: "Süre kaydedilemedi" }, { status: 500 });
  }
}

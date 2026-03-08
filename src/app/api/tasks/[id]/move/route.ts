import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { moveTaskSchema, idParamSchema } from "@/lib/security/validate";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`task:move:${ip}`, 60);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  try {
    const parsed = idParamSchema.parse({ id });
    const body = await request.json();
    const validated = moveTaskSchema.parse(body);
    const moved = store.moveTask(parsed.id, validated.status, validated.order);
    if (!moved) return NextResponse.json({ error: "Görev bulunamadı" }, { status: 404 });
    return NextResponse.json(moved);
  } catch (error: any) {
    if (error.name === "ZodError") return NextResponse.json({ error: "Geçersiz veri" }, { status: 400 });
    return NextResponse.json({ error: "Taşınamadı" }, { status: 500 });
  }
}

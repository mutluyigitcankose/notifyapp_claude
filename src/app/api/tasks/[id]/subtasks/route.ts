import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { addSubtaskSchema, idParamSchema } from "@/lib/security/validate";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`task:subtask:${ip}`, 30);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  try {
    const parsed = idParamSchema.parse({ id });
    const body = await request.json();
    const validated = addSubtaskSchema.parse(body);
    const subtask = store.addSubtask(parsed.id, validated.title);
    if (!subtask) return NextResponse.json({ error: "Görev bulunamadı" }, { status: 404 });
    return NextResponse.json(subtask, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") return NextResponse.json({ error: "Geçersiz veri" }, { status: 400 });
    return NextResponse.json({ error: "Alt görev eklenemedi" }, { status: 500 });
  }
}

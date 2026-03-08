import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { setReminderSchema, idParamSchema } from "@/lib/security/validate";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`task:reminder:${ip}`, 20);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  try {
    const parsed = idParamSchema.parse({ id });
    const body = await request.json();
    const validated = setReminderSchema.parse(body);
    const reminder = store.setReminder(parsed.id, validated.time, validated.message || "");
    if (!reminder) return NextResponse.json({ error: "Görev bulunamadı" }, { status: 404 });
    return NextResponse.json(reminder, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") return NextResponse.json({ error: "Geçersiz veri" }, { status: 400 });
    return NextResponse.json({ error: "Hatırlatıcı ayarlanamadı" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`task:reminder:delete:${ip}`, 20);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  const parsed = idParamSchema.safeParse({ id });
  if (!parsed.success) return NextResponse.json({ error: "Geçersiz ID" }, { status: 400 });
  store.clearReminder(parsed.data.id);
  return NextResponse.json({ success: true });
}

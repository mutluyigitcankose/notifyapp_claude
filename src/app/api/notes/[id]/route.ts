import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { updateNoteSchema, idParamSchema } from "@/lib/security/validate";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`note:patch:${ip}`, 30);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  try {
    const parsed = idParamSchema.parse({ id });
    const body = await request.json();
    const validated = updateNoteSchema.parse(body);
    const updated = store.updateNote(parsed.id, validated);
    if (!updated) return NextResponse.json({ error: "Not bulunamadı" }, { status: 404 });
    return NextResponse.json(updated);
  } catch (error: any) {
    if (error.name === "ZodError") return NextResponse.json({ error: "Geçersiz veri" }, { status: 400 });
    return NextResponse.json({ error: "Güncellenemedi" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`note:delete:${ip}`, 15);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  const parsed = idParamSchema.safeParse({ id });
  if (!parsed.success) return NextResponse.json({ error: "Geçersiz ID" }, { status: 400 });
  const deleted = store.deleteNote(parsed.data.id);
  if (!deleted) return NextResponse.json({ error: "Not bulunamadı" }, { status: 404 });
  return NextResponse.json({ success: true });
}

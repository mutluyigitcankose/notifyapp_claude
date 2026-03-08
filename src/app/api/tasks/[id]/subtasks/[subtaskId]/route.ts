import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { idParamSchema } from "@/lib/security/validate";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

type RouteParams = { params: Promise<{ id: string; subtaskId: string }> };

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id, subtaskId } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`task:subtask:toggle:${ip}`, 60);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  const taskParsed = idParamSchema.safeParse({ id });
  const subtaskParsed = idParamSchema.safeParse({ id: subtaskId });
  if (!taskParsed.success || !subtaskParsed.success) {
    return NextResponse.json({ error: "Geçersiz ID" }, { status: 400 });
  }

  const toggled = store.toggleSubtask(taskParsed.data.id, subtaskParsed.data.id);
  if (!toggled) return NextResponse.json({ error: "Alt görev bulunamadı" }, { status: 404 });
  return NextResponse.json(toggled);
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id, subtaskId } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`task:subtask:delete:${ip}`, 30);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  const taskParsed = idParamSchema.safeParse({ id });
  const subtaskParsed = idParamSchema.safeParse({ id: subtaskId });
  if (!taskParsed.success || !subtaskParsed.success) {
    return NextResponse.json({ error: "Geçersiz ID" }, { status: 400 });
  }

  const deleted = store.deleteSubtask(taskParsed.data.id, subtaskParsed.data.id);
  if (!deleted) return NextResponse.json({ error: "Alt görev bulunamadı" }, { status: 404 });
  return NextResponse.json({ success: true });
}

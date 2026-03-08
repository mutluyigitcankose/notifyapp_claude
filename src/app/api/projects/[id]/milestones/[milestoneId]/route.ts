import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { idParamSchema } from "@/lib/security/validate";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

type RouteParams = { params: Promise<{ id: string; milestoneId: string }> };

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id, milestoneId } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`milestone:toggle:${ip}`, 30);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  const projectParsed = idParamSchema.safeParse({ id });
  const milestoneParsed = idParamSchema.safeParse({ id: milestoneId });
  if (!projectParsed.success || !milestoneParsed.success) {
    return NextResponse.json({ error: "Geçersiz ID" }, { status: 400 });
  }

  const toggled = store.toggleMilestone(projectParsed.data.id, milestoneParsed.data.id);
  if (!toggled) return NextResponse.json({ error: "Milestone bulunamadı" }, { status: 404 });
  return NextResponse.json(toggled);
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id, milestoneId } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`milestone:delete:${ip}`, 15);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  const projectParsed = idParamSchema.safeParse({ id });
  const milestoneParsed = idParamSchema.safeParse({ id: milestoneId });
  if (!projectParsed.success || !milestoneParsed.success) {
    return NextResponse.json({ error: "Geçersiz ID" }, { status: 400 });
  }

  const deleted = store.deleteMilestone(projectParsed.data.id, milestoneParsed.data.id);
  if (!deleted) return NextResponse.json({ error: "Milestone bulunamadı" }, { status: 404 });
  return NextResponse.json({ success: true });
}

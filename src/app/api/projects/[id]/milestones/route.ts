import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { createMilestoneSchema, idParamSchema } from "@/lib/security/validate";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`milestone:post:${ip}`, 20);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  try {
    const parsed = idParamSchema.parse({ id });
    const body = await request.json();
    const validated = createMilestoneSchema.parse(body);
    const milestone = store.addMilestone(parsed.id, validated);
    if (!milestone) return NextResponse.json({ error: "Proje bulunamadı" }, { status: 404 });
    return NextResponse.json(milestone, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") return NextResponse.json({ error: "Geçersiz veri" }, { status: 400 });
    return NextResponse.json({ error: "Milestone oluşturulamadı" }, { status: 500 });
  }
}

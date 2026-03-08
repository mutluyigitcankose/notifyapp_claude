import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { addCommentSchema, idParamSchema } from "@/lib/security/validate";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`task:comment:${ip}`, 30);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  try {
    const parsed = idParamSchema.parse({ id });
    const body = await request.json();
    const validated = addCommentSchema.parse(body);
    const comment = store.addComment(parsed.id, validated.text, validated.author);
    if (!comment) return NextResponse.json({ error: "Görev bulunamadı" }, { status: 404 });
    return NextResponse.json(comment, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") return NextResponse.json({ error: "Geçersiz veri" }, { status: 400 });
    return NextResponse.json({ error: "Yorum eklenemedi" }, { status: 500 });
  }
}

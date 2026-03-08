import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { updateProjectSchema, idParamSchema } from "@/lib/security/validate";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`project:get:${ip}`, 60);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  const parsed = idParamSchema.safeParse({ id });
  if (!parsed.success) return NextResponse.json({ error: "Geçersiz ID" }, { status: 400 });

  const project = store.getProjects().find((p) => p.id === parsed.data.id);
  if (!project) return NextResponse.json({ error: "Proje bulunamadı" }, { status: 404 });
  return NextResponse.json(project);
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`project:patch:${ip}`, 20);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  try {
    const parsed = idParamSchema.parse({ id });
    const body = await request.json();
    const validated = updateProjectSchema.parse(body);
    const updated = store.updateProject(parsed.id, validated);
    if (!updated) return NextResponse.json({ error: "Proje bulunamadı" }, { status: 404 });
    return NextResponse.json(updated);
  } catch (error: any) {
    if (error.name === "ZodError") return NextResponse.json({ error: "Geçersiz veri" }, { status: 400 });
    return NextResponse.json({ error: "Güncellenemedi" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`project:delete:${ip}`, 10);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  const parsed = idParamSchema.safeParse({ id });
  if (!parsed.success) return NextResponse.json({ error: "Geçersiz ID" }, { status: 400 });
  const deleted = store.deleteProject(parsed.data.id);
  if (!deleted) return NextResponse.json({ error: "Proje bulunamadı" }, { status: 404 });
  return NextResponse.json({ success: true });
}

import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { createTaskSchema } from "@/lib/security/validate";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`tasks:get:${ip}`, 60);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || undefined;
  const projectId = searchParams.get("projectId");

  return NextResponse.json(
    store.getTasks({ status, projectId: projectId ? parseInt(projectId) : undefined })
  );
}

export async function POST(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`tasks:post:${ip}`, 20);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  try {
    const body = await request.json();
    const validated = createTaskSchema.parse(body);
    const newTask = store.addTask(validated as any);
    return NextResponse.json(newTask, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") return NextResponse.json({ error: "Geçersiz veri" }, { status: 400 });
    return NextResponse.json({ error: "Görev oluşturulamadı" }, { status: 500 });
  }
}

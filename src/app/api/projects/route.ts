import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { createProjectSchema } from "@/lib/security/validate";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`projects:get:${ip}`, 60);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  return NextResponse.json(store.getProjects());
}

export async function POST(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`projects:post:${ip}`, 10);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  try {
    const body = await request.json();
    const validated = createProjectSchema.parse(body);
    const newProject = store.addProject(validated);
    return NextResponse.json(newProject, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ error: "Geçersiz veri", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Proje oluşturulamadı" }, { status: 500 });
  }
}

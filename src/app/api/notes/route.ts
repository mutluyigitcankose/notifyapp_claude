import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { createNoteSchema } from "@/lib/security/validate";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`notes:get:${ip}`, 60);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  return NextResponse.json(store.getNotes());
}

export async function POST(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`notes:post:${ip}`, 15);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  try {
    const body = await request.json();
    const validated = createNoteSchema.parse(body);
    const newNote = store.addNote(validated);
    return NextResponse.json(newNote, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") return NextResponse.json({ error: "Geçersiz veri" }, { status: 400 });
    return NextResponse.json({ error: "Oluşturulamadı" }, { status: 500 });
  }
}

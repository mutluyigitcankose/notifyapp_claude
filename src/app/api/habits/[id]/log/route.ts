import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`habit:log:${ip}`, 30);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  const habitId = parseInt(id);
  if (isNaN(habitId)) return NextResponse.json({ error: "Geçersiz ID" }, { status: 400 });

  let date: string | undefined;
  try {
    const body = await request.json();
    date = body.date;
  } catch {}

  const log = store.logHabit(habitId, date);
  if (!log) return NextResponse.json({ error: "Alışkanlık bulunamadı" }, { status: 404 });
  return NextResponse.json(log, { status: 201 });
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const ip = getClientIP(request);
  const { success } = rateLimit(`habit:unlog:${ip}`, 30);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  const habitId = parseInt(id);
  if (isNaN(habitId)) return NextResponse.json({ error: "Geçersiz ID" }, { status: 400 });

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") || undefined;

  const deleted = store.unlogHabit(habitId, date);
  if (!deleted) return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });
  return NextResponse.json({ success: true });
}

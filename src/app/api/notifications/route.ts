import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/db/memory-store";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`notifications:get:${ip}`, 60);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  // Also check for triggered reminders
  store.getTriggeredReminders();

  return NextResponse.json(store.getNotifications());
}

export async function POST(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`notifications:post:${ip}`, 20);
  if (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  try {
    const body = await request.json();
    if (body.action === "markAllRead") {
      store.markAllNotificationsRead();
      return NextResponse.json({ success: true });
    }
    if (body.action === "markRead" && body.id) {
      store.markNotificationRead(body.id);
      return NextResponse.json({ success: true });
    }
    if (body.action === "delete" && body.id) {
      store.deleteNotification(body.id);
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ error: "Geçersiz eylem" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "İşlem başarısız" }, { status: 500 });
  }
}

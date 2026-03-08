import { NextRequest, NextResponse } from "next/server";
import { fetchNews, newsCategories } from "@/lib/api/news";
import { rateLimit, getClientIP } from "@/lib/security/rate-limit";

// GET /api/news?category=tech&pageSize=10
export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  const { success } = rateLimit(`news:get:${ip}`, 30);
  if (!success) {
    return NextResponse.json({ error: "Rate limit" }, { status: 429 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || "tech";
    const pageSize = Math.min(
      parseInt(searchParams.get("pageSize") || "10"),
      20
    );

    // Validate category
    const validCategories = newsCategories.map((c) => c.value);
    if (!validCategories.includes(category)) {
      return NextResponse.json(
        { error: "Geçersiz kategori" },
        { status: 400 }
      );
    }

    const news = await fetchNews(category, pageSize);
    return NextResponse.json({ articles: news, category });
  } catch (error) {
    console.error("News API error:", error);
    return NextResponse.json(
      { error: "Haberler alınamadı" },
      { status: 500 }
    );
  }
}

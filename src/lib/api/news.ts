import { z } from "zod";

// ═══════════════════════════════════════════════════════════════════════
// Tüm API'ler ÜCRETSİZ ve API KEY GEREKTİRMEZ
// ═══════════════════════════════════════════════════════════════════════

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  url: string;
  imageUrl?: string;
  publishedAt: string;
  source: string;
  score?: number;
  commentCount?: number;
}

// ── HackerNews API ─────────────────────────────────────────────────────
const HN_BASE = "https://hacker-news.firebaseio.com/v0";

async function fetchHNItem(id: number) {
  try {
    const res = await fetch(`${HN_BASE}/item/${id}.json`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchHackerNews(limit: number = 10): Promise<NewsItem[]> {
  try {
    const res = await fetch(`${HN_BASE}/topstories.json`, {
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 600 },
    });
    if (!res.ok) throw new Error(`HN error: ${res.status}`);

    const ids: number[] = await res.json();
    const items = await Promise.all(ids.slice(0, limit).map(fetchHNItem));

    return items
      .filter((item) => item && item.type === "story" && item.title)
      .map((item) => ({
        id: `hn-${item.id}`,
        title: item.title,
        summary: `${item.score || 0} puan · ${item.by || "anonim"} · ${item.descendants || 0} yorum`,
        category: "Teknoloji",
        url: item.url || `https://news.ycombinator.com/item?id=${item.id}`,
        publishedAt: item.time ? new Date(item.time * 1000).toISOString() : new Date().toISOString(),
        source: "Hacker News",
        score: item.score,
        commentCount: item.descendants,
      }));
  } catch {
    return [];
  }
}

// ── Space Flight News API ── Uzay haberleri, API key gerektirmez ──────
const SNAPI_BASE = "https://api.spaceflightnewsapi.net/v4";

export async function fetchSpaceNews(limit: number = 6): Promise<NewsItem[]> {
  try {
    const res = await fetch(`${SNAPI_BASE}/articles/?limit=${limit}&ordering=-published_at`, {
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 900 },
    });
    if (!res.ok) throw new Error(`SNAPI error: ${res.status}`);
    const raw = await res.json();

    return (raw.results || []).map((a: any) => ({
      id: `space-${a.id}`,
      title: a.title,
      summary: (a.summary || "").slice(0, 150),
      category: "Uzay/Bilim",
      url: a.url,
      imageUrl: a.image_url || undefined,
      publishedAt: a.published_at,
      source: a.news_site,
    }));
  } catch {
    return [];
  }
}

// ── GitHub Trending ── API key gerektirmez (60 istek/saat) ────────────
export interface TrendingRepo {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  stars: number;
  language: string | null;
  url: string;
}

export async function fetchGitHubTrending(limit: number = 6): Promise<TrendingRepo[]> {
  try {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const dateStr = weekAgo.toISOString().split("T")[0];

    const res = await fetch(
      `https://api.github.com/search/repositories?q=created:>${dateStr}&sort=stars&order=desc&per_page=${limit}`,
      {
        signal: AbortSignal.timeout(8000),
        next: { revalidate: 1800 },
      }
    );
    if (!res.ok) throw new Error(`GitHub error: ${res.status}`);
    const raw = await res.json();

    return (raw.items || []).map((r: any) => ({
      id: r.id,
      name: r.name,
      fullName: r.full_name,
      description: r.description,
      stars: r.stargazers_count,
      language: r.language,
      url: r.html_url,
    }));
  } catch {
    return [];
  }
}

// ── Wikipedia "Tarihte Bugün" ── API key gerektirmez ──────────────────
export interface WikiEvent {
  year: number;
  text: string;
  pages: { title: string; thumbnail?: { source: string }; extract?: string }[];
}

export async function fetchWikipediaOnThisDay(): Promise<WikiEvent[]> {
  try {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/${month}/${day}`,
      {
        signal: AbortSignal.timeout(8000),
        headers: { "User-Agent": "CommandCenter/2.0" },
        next: { revalidate: 86400 },
      }
    );
    if (!res.ok) throw new Error(`Wikipedia error: ${res.status}`);
    const raw = await res.json();

    return (raw.events || []).slice(0, 10).map((e: any) => ({
      year: e.year,
      text: e.text,
      pages: (e.pages || []).slice(0, 1).map((p: any) => ({
        title: p.title,
        thumbnail: p.thumbnail,
        extract: p.extract?.slice(0, 200),
      })),
    }));
  } catch {
    return [];
  }
}

// ── Useless Fun Facts ── API key gerektirmez ──────────────────────────
export interface FunFact {
  text: string;
  source: string;
}

export async function fetchFunFact(): Promise<FunFact> {
  try {
    const res = await fetch("https://uselessfacts.jsph.pl/api/v2/facts/random?language=en", {
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`Facts error: ${res.status}`);
    const raw = await res.json();
    return { text: raw.text, source: raw.source || "Unknown" };
  } catch {
    return {
      text: "Bal asla bozulmaz. Arkeologlar 3000 yıllık Mısır mezarlarında hala yenilebilir bal bulmuşlardır.",
      source: "Bilim",
    };
  }
}

// ── Kategori tanımları ────────────────────────────────────────────────
export const newsCategories = [
  { value: "tech", label: "Teknoloji" },
  { value: "space", label: "Uzay/Bilim" },
  { value: "github", label: "GitHub" },
  { value: "history", label: "Tarihte Bugün" },
];

// ── Birleşik haber çekme fonksiyonu ───────────────────────────────────
export async function fetchNews(
  category: string = "tech",
  pageSize: number = 10
): Promise<NewsItem[]> {
  switch (category) {
    case "tech":
      return fetchHackerNews(pageSize);
    case "space":
      return fetchSpaceNews(pageSize);
    case "github": {
      const repos = await fetchGitHubTrending(pageSize);
      return repos.map((r) => ({
        id: `gh-${r.id}`,
        title: r.fullName,
        summary: r.description || "Açıklama yok",
        category: r.language || "Çeşitli",
        url: r.url,
        publishedAt: new Date().toISOString(),
        source: `★ ${r.stars.toLocaleString("tr-TR")}`,
      }));
    }
    case "history": {
      const events = await fetchWikipediaOnThisDay();
      return events.map((e, i) => ({
        id: `wiki-${i}`,
        title: `${e.year}: ${e.text}`,
        summary: e.pages[0]?.extract || "",
        category: "Tarih",
        url: e.pages[0]
          ? `https://en.wikipedia.org/wiki/${encodeURIComponent(e.pages[0].title)}`
          : "https://en.wikipedia.org",
        imageUrl: e.pages[0]?.thumbnail?.source,
        publishedAt: new Date().toISOString(),
        source: "Wikipedia",
      }));
    }
    default:
      return fetchHackerNews(pageSize);
  }
}

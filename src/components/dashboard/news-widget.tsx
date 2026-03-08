"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch } from "@/hooks/use-fetch";
import type { NewsItem } from "@/types";
import {
  ExternalLink,
  Newspaper,
  Clock,
  RefreshCw,
  Rocket,
  Code2,
  History,
  Cpu,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { useState } from "react";

const categories = [
  { value: "tech", label: "Teknoloji", icon: Cpu },
  { value: "space", label: "Uzay", icon: Rocket },
  { value: "github", label: "GitHub", icon: Code2 },
  { value: "history", label: "Tarihte Bugün", icon: History },
];

export function NewsWidget() {
  const [category, setCategory] = useState("tech");
  const { data, loading, refetch } = useFetch<{ articles: NewsItem[] }>(
    `/api/news?category=${category}&pageSize=8`
  );

  const articles = data?.articles || [];

  return (
    <Card className="card-hover">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Newspaper className="h-4 w-4 text-blue-400" />
            <span>Canlı Akış</span>
          </div>
          <button
            onClick={refetch}
            className="p-1.5 rounded-lg hover:bg-[var(--accent)] transition-colors cursor-pointer"
            title="Yenile"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[var(--muted-foreground)] ${loading ? "animate-spin" : ""}`}
            />
          </button>
        </CardTitle>
        <div className="flex gap-1 flex-wrap mt-2">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  category === cat.value
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm"
                    : "bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--accent)]"
                }`}
              >
                <Icon className="h-3 w-3" />
                {cat.label}
              </button>
            );
          })}
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-14 w-14 rounded-lg shrink-0" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2 max-h-[380px] overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
            {articles.slice(0, 6).map((article) => (
              <a
                key={article.id}
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex gap-3 p-2 rounded-lg hover:bg-[var(--accent)] transition-colors group"
              >
                {article.imageUrl && (
                  <img
                    src={article.imageUrl}
                    alt=""
                    className="h-14 w-14 rounded-lg object-cover shrink-0"
                    loading="lazy"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-2 group-hover:text-[var(--primary)] transition-colors leading-snug">
                    {article.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    {article.source && (
                      <span className="text-[10px] font-medium text-[var(--primary)]/70">
                        {article.source}
                      </span>
                    )}
                    {article.category && article.category !== "Teknoloji" && (
                      <span className="text-[10px] text-[var(--muted-foreground)] bg-[var(--secondary)] px-1.5 py-0.5 rounded">
                        {article.category}
                      </span>
                    )}
                    <span className="text-[10px] text-[var(--muted-foreground)] flex items-center gap-0.5">
                      <Clock className="h-2.5 w-2.5" />
                      {formatDistanceToNow(new Date(article.publishedAt), {
                        addSuffix: true,
                        locale: tr,
                      })}
                    </span>
                  </div>
                </div>
                <ExternalLink className="h-3 w-3 text-[var(--muted-foreground)] opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-1" />
              </a>
            ))}

            {articles.length === 0 && (
              <div className="text-center py-6">
                <Newspaper className="h-8 w-8 text-[var(--muted-foreground)] mx-auto mb-2" />
                <p className="text-sm text-[var(--muted-foreground)]">
                  Veri yüklenemedi, tekrar deneyin
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

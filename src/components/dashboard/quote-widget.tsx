"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch } from "@/hooks/use-fetch";
import type { Quote } from "@/types";
import { Quote as QuoteIcon, Sparkles } from "lucide-react";

export function QuoteWidget() {
  const { data: quote, loading } = useFetch<Quote>("/api/quote");

  if (loading) {
    return (
      <Card className="card-hover col-span-full bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-500/20">
        <CardContent className="p-5">
          <Skeleton className="h-5 w-full mb-2" />
          <Skeleton className="h-4 w-32" />
        </CardContent>
      </Card>
    );
  }

  if (!quote) return null;

  return (
    <Card className="card-hover col-span-full bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 border-indigo-500/20 overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-purple-500/10 to-transparent rounded-bl-full" />
      <CardContent className="p-5 relative">
        <div className="flex items-start gap-3">
          <div className="shrink-0 mt-0.5">
            <div className="rounded-full bg-indigo-500/15 p-2">
              <QuoteIcon className="h-4 w-4 text-indigo-400" />
            </div>
          </div>
          <div>
            <p className="text-sm italic leading-relaxed text-[var(--foreground)]">
              &ldquo;{quote.content}&rdquo;
            </p>
            <p className="text-xs text-[var(--muted-foreground)] mt-2 font-medium">
              &mdash; {quote.author}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

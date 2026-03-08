"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useFetch } from "@/hooks/use-fetch";
import type { FunFact } from "@/types";
import { Lightbulb, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function FactWidget() {
  const { data, loading, refetch } = useFetch<FunFact>("/api/facts");

  if (loading) {
    return (
      <Card className="card-hover bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/20">
        <CardContent className="p-4">
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-2/3" />
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  return (
    <Card className="card-hover bg-gradient-to-br from-amber-500/10 via-yellow-500/5 to-orange-500/10 border-amber-500/20 overflow-hidden relative">
      <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-amber-500/10 to-transparent rounded-bl-full" />
      <CardContent className="p-4 relative">
        <div className="flex items-start gap-3">
          <div className="shrink-0 mt-0.5">
            <div className="rounded-full bg-amber-500/15 p-2">
              <Lightbulb className="h-4 w-4 text-amber-400" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] font-medium text-amber-400 uppercase tracking-wider">
                Biliyor muydun?
              </p>
              <button
                onClick={refetch}
                className="p-1 rounded hover:bg-[var(--accent)] cursor-pointer transition-colors"
                title="Yeni bilgi"
              >
                <RefreshCw className="h-3 w-3 text-[var(--muted-foreground)]" />
              </button>
            </div>
            <p className="text-sm leading-relaxed">
              {data.text}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

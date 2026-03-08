"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch } from "@/hooks/use-fetch";
import type { FinanceData } from "@/types";
import { TrendingUp, TrendingDown, DollarSign, Bitcoin, ArrowUpDown } from "lucide-react";
import { useState } from "react";

export function FinanceWidget() {
  const { data, loading } = useFetch<FinanceData>("/api/finance");
  const [tab, setTab] = useState<"crypto" | "forex">("crypto");

  if (loading) {
    return (
      <Card className="card-hover">
        <CardHeader>
          <CardTitle>Finans</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="card-hover">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Finans</span>
          <div className="flex gap-1">
            <button
              onClick={() => setTab("crypto")}
              className={`px-2 py-0.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                tab === "crypto"
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              Kripto
            </button>
            <button
              onClick={() => setTab("forex")}
              className={`px-2 py-0.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                tab === "forex"
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              Döviz
            </button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {tab === "crypto" && data?.crypto && (
          <div className="space-y-2">
            {data.crypto.map((coin) => (
              <div
                key={coin.id}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-[var(--accent)] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-amber-500/15 flex items-center justify-center">
                    <Bitcoin className="h-4 w-4 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{coin.symbol}</p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">
                      {coin.name}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-mono font-medium">
                    ${coin.price >= 1 ? coin.price.toLocaleString("tr-TR", { maximumFractionDigits: 2 }) : coin.price.toFixed(4)}
                  </p>
                  <div className="flex items-center gap-0.5 justify-end">
                    {coin.change24h >= 0 ? (
                      <TrendingUp className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-red-500" />
                    )}
                    <span
                      className={`text-[10px] font-medium ${
                        coin.change24h >= 0
                          ? "text-emerald-500"
                          : "text-red-500"
                      }`}
                    >
                      {coin.change24h >= 0 ? "+" : ""}
                      {coin.change24h.toFixed(2)}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "forex" && data?.forex && (
          <div className="space-y-2">
            {data.forex.map((rate) => (
              <div
                key={rate.currency}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-[var(--accent)] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-blue-500/15 flex items-center justify-center">
                    <DollarSign className="h-4 w-4 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">USD/{rate.currency}</p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">
                      {rate.name}
                    </p>
                  </div>
                </div>
                <p className="text-sm font-mono font-medium">
                  {rate.rate.toLocaleString("tr-TR", { maximumFractionDigits: 4 })}
                </p>
              </div>
            ))}
          </div>
        )}

        {!data?.crypto?.length && !data?.forex?.length && (
          <p className="text-sm text-[var(--muted-foreground)] text-center py-4">
            Finans verileri yüklenemedi
          </p>
        )}
      </CardContent>
    </Card>
  );
}

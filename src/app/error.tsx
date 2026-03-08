"use client";

import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
      <div className="text-center space-y-4 max-w-md px-4">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-red-500/15 flex items-center justify-center">
          <AlertTriangle className="h-8 w-8 text-red-500" />
        </div>
        <h2 className="text-xl font-bold">Bir şeyler ters gitti</h2>
        <p className="text-sm text-[var(--muted-foreground)]">
          Beklenmedik bir hata oluştu. Lütfen tekrar deneyin.
        </p>
        <Button onClick={() => reset()} variant="outline" className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Tekrar Dene
        </Button>
      </div>
    </div>
  );
}

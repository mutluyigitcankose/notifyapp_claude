import { Button } from "@/components/ui/button";
import { Home, MapPin } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
      <div className="text-center space-y-4 max-w-md px-4">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-500/15 flex items-center justify-center">
          <MapPin className="h-8 w-8 text-amber-500" />
        </div>
        <h2 className="text-4xl font-bold">404</h2>
        <p className="text-sm text-[var(--muted-foreground)]">
          Aradığınız sayfa bulunamadı.
        </p>
        <Link href="/">
          <Button variant="outline" className="gap-2">
            <Home className="h-4 w-4" />
            Ana Sayfaya Dön
          </Button>
        </Link>
      </div>
    </div>
  );
}

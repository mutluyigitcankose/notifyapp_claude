import { cn } from "@/lib/utils/cn";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "destructive" | "outline";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
        {
          "bg-[var(--primary)] text-[var(--primary-foreground)]": variant === "default",
          "bg-emerald-500/15 text-emerald-500": variant === "success",
          "bg-amber-500/15 text-amber-500": variant === "warning",
          "bg-red-500/15 text-red-500": variant === "destructive",
          "border border-[var(--border)] text-[var(--muted-foreground)]": variant === "outline",
        },
        className
      )}
      {...props}
    />
  );
}

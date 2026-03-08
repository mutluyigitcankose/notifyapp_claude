import { cn } from "@/lib/utils/cn";
import { forwardRef } from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "secondary" | "ghost" | "destructive" | "outline";
  size?: "sm" | "md" | "lg" | "icon";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
          {
            "bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 shadow-sm":
              variant === "default",
            "bg-[var(--secondary)] text-[var(--secondary-foreground)] hover:bg-[var(--accent)]":
              variant === "secondary",
            "hover:bg-[var(--accent)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]":
              variant === "ghost",
            "bg-[var(--destructive)] text-white hover:opacity-90":
              variant === "destructive",
            "border border-[var(--border)] bg-transparent hover:bg-[var(--accent)] text-[var(--foreground)]":
              variant === "outline",
          },
          {
            "h-8 px-3 text-xs": size === "sm",
            "h-9 px-4 text-sm": size === "md",
            "h-11 px-6 text-base": size === "lg",
            "h-9 w-9 p-0": size === "icon",
          },
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };

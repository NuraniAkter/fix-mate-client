import Link from "next/link";
import { Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

// Same mark, size and type on every page (navbar + footer).
export function Logo({
  className,
  light = false,
}: {
  className?: string;
  light?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label="FixMate home"
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[oklch(0.58_0.115_185)] via-[oklch(0.46_0.09_193)] to-[oklch(0.32_0.075_207)] text-white shadow-md shadow-primary/30 ring-1 ring-white/25 transition-transform duration-300 group-hover:-rotate-3">
        <span className="pointer-events-none absolute -top-3 -right-2 size-6 rounded-full bg-white/20 blur-[1px]" />
        <Wrench className="relative size-5 -rotate-12 drop-shadow-sm" strokeWidth={2.5} />
        <svg
          viewBox="0 0 24 24"
          className="absolute right-1 bottom-1 size-3 text-amber-300 drop-shadow"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 1.5l2.1 6.4 6.4 2.1-6.4 2.1L12 18.5l-2.1-6.4L3.5 10l6.4-2.1z" />
        </svg>
      </span>
      <span
        className={cn(
          "text-[1.35rem] font-extrabold tracking-tight",
          light ? "text-white" : "text-foreground"
        )}
      >
        Fix
        <span
          className={cn(
            light
              ? "text-teal-300"
              : "bg-gradient-to-r from-primary to-teal-600 bg-clip-text text-transparent dark:to-teal-300"
          )}
        >
          Mate
        </span>
      </span>
    </Link>
  );
}

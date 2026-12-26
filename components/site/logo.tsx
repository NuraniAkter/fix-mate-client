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
      className={cn("inline-flex items-center gap-2.5", className)}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/30">
        <Wrench className="size-5" strokeWidth={2.4} />
      </span>
      <span
        className={cn(
          "text-xl font-bold tracking-tight",
          light ? "text-white" : "text-foreground"
        )}
      >
        Fix<span className="text-primary">{light ? "Mate" : "Mate"}</span>
      </span>
    </Link>
  );
}

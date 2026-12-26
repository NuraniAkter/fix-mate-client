"use client";

import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="fm-hero-bg flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border bg-card p-8 text-center shadow-xl shadow-primary/5 sm:p-10">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertTriangle className="size-8" />
        </span>
        <h1 className="mt-5 text-2xl font-bold sm:text-3xl">Something went wrong</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          We hit an unexpected error while loading this page. Please try again — if the problem
          continues, go back to the home page.
        </p>
        {error?.digest && (
          <p className="mt-3 font-mono text-xs text-muted-foreground">Reference: {error.digest}</p>
        )}
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button className="h-10 rounded-full px-5" onClick={() => reset()}>
            <RotateCcw className="size-4" /> Try Again
          </Button>
          <Button
            variant="outline"
            className="h-10 rounded-full px-5"
            render={<Link href="/" />}
            nativeButton={false}
          >
            <Home className="size-4" /> Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}

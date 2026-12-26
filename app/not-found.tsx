import Link from "next/link";
import { ArrowLeft, Home, Search, Wrench } from "lucide-react";

import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="fm-hero-bg flex min-h-screen flex-col">
      <header className="fm-wrap flex h-16 items-center">
        <Logo />
      </header>

      <main className="fm-wrap flex flex-1 items-center justify-center py-16">
        <div className="w-full max-w-xl rounded-3xl border bg-card p-8 text-center shadow-xl shadow-primary/5 sm:p-12">
          {/* Tools-themed illustration */}
          <div className="relative mx-auto grid size-40 place-items-center">
            <span className="absolute inset-0 rounded-full bg-primary/10" />
            <span className="absolute inset-4 rounded-full border-2 border-dashed border-primary/30" />
            <span className="relative grid size-20 rotate-[-12deg] place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
              <Wrench className="size-10" strokeWidth={2.2} />
            </span>
            <span className="absolute top-2 right-3 rounded-full border bg-background px-2.5 py-1 text-xs font-bold text-primary shadow-sm">
              404
            </span>
          </div>

          <p className="mt-6 text-sm font-semibold tracking-wide text-primary uppercase">
            Error 404
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">This page needs a repair</h1>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            The page you are looking for doesn&apos;t exist, was moved, or the service is no longer
            available. Let&apos;s get you back to something that works.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="lg" className="h-11 rounded-full px-6" render={<Link href="/" />} nativeButton={false}>
              <Home className="size-4" /> Back to Home
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-11 rounded-full px-6"
              render={<Link href="/services" />}
              nativeButton={false}
            >
              <Search className="size-4" /> Browse Services
            </Button>
          </div>

          <Link
            href="/services"
            className="mt-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-3.5" /> Looking for a service? Start from the services page
          </Link>
        </div>
      </main>
    </div>
  );
}

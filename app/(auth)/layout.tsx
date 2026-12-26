import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Logo } from "@/components/site/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="fm-hero-bg flex min-h-screen flex-col">
      <header className="fm-wrap flex h-16 items-center justify-between">
        <Logo />
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back to home
        </Link>
      </header>
      <main className="fm-wrap flex flex-1 items-center justify-center py-10">{children}</main>
      <footer className="fm-wrap py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} FixMate — trusted repairs, on your schedule.
      </footer>
    </div>
  );
}

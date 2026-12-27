import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import { Logo } from "@/components/site/logo";
import { CATEGORIES } from "@/lib/constants";

function XLogo({ className }: { className?: string }) {
  // New X (formerly Twitter) mark.
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.5V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.9v3h2.6V21z" />
    </svg>
  );
}

function InstagramLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedinLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M6.94 8.75H3.75V20h3.19zM5.35 3.5a1.85 1.85 0 1 0 0 3.7 1.85 1.85 0 0 0 0-3.7zM20.25 13.6c0-3.13-1.67-4.59-3.9-4.59-1.8 0-2.6.99-3.05 1.68V8.75H10.1V20h3.2v-6.03c0-1.6.3-3.15 2.28-3.15 1.95 0 1.98 1.83 1.98 3.25V20h3.19z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden bg-gradient-to-br from-[oklch(0.27_0.06_188)] via-[oklch(0.2_0.042_207)] to-[oklch(0.16_0.03_232)] text-slate-300">
      <div className="pointer-events-none absolute -top-24 right-0 size-80 rounded-full bg-teal-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-0 size-72 rounded-full bg-amber-300/10 blur-3xl" />
      <div className="fm-wrap relative grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
            Trusted, verified technicians for your devices and home appliances.
            Transparent pricing, live job tracking and pay only after the work is done.
          </p>
          <div className="mt-5 flex items-center gap-2.5">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="FixMate on X"
              className="grid size-9 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/10 transition-colors hover:bg-teal-400 hover:text-slate-950"
            >
              <XLogo className="size-4" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="FixMate on Facebook"
              className="grid size-9 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/10 transition-colors hover:bg-teal-400 hover:text-slate-950"
            >
              <FacebookLogo className="size-4.5" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="FixMate on Instagram"
              className="grid size-9 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/10 transition-colors hover:bg-teal-400 hover:text-slate-950"
            >
              <InstagramLogo className="size-4.5" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="FixMate on LinkedIn"
              className="grid size-9 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/10 transition-colors hover:bg-teal-400 hover:text-slate-950"
            >
              <LinkedinLogo className="size-4" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-sm font-semibold tracking-wide text-white uppercase">Quick Links</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/" className="transition-colors hover:text-white">Home</Link></li>
            <li><Link href="/services" className="transition-colors hover:text-white">Services</Link></li>
            <li><Link href="/about" className="transition-colors hover:text-white">How It Works</Link></li>
            <li><Link href="/sign-up" className="transition-colors hover:text-white">Become a Technician</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-sm font-semibold tracking-wide text-white uppercase">Popular Categories</h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
            {CATEGORIES.map((category) => (
              <li key={category}>
                <Link
                  href={`/services?category=${encodeURIComponent(category)}`}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-sm font-semibold tracking-wide text-white uppercase">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-teal-300" />
              <span>hello@fixmate.com</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-teal-300" />
              <span>+880 1700-000000</span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-teal-300" />
              <span>House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="fm-wrap flex flex-col items-center justify-between gap-2 py-5 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} FixMate. All rights reserved.</p>
          <p>Repairs made simple — pay only after completion.</p>
        </div>
      </div>
    </footer>
  );
}

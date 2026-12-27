"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ServiceCard, ServiceCardSkeleton } from "@/components/shared/service-card";
import { CategoryIcon } from "@/components/site/category-icon";
import { api } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";
import type { Service, ServiceListResponse } from "@/lib/types";

const STEPS = [
  {
    icon: Search,
    title: "Find a Service",
    text: "Browse approved repair services by category, price or service mode and compare verified technicians.",
  },
  {
    icon: ClipboardList,
    title: "Send a Request",
    text: "Describe the problem, pick a preferred date and share your address. The technician is notified instantly.",
  },
  {
    icon: Wrench,
    title: "Technician Fixes It",
    text: "Track every step — accepted, in progress, completed — and see the final amount before paying anything.",
  },
  {
    icon: CreditCard,
    title: "Pay After Completion",
    text: "Once the job is marked completed, pay securely with Stripe. No advance payment, ever.",
  },
];

const TESTIMONIALS = [
  {
    name: "Farhana Akter",
    area: "Mirpur, Dhaka",
    text: "My iPhone screen was replaced in under two hours. I could follow every status update and only paid after checking the phone.",
  },
  {
    name: "Mahmudul Hasan",
    area: "Uttara, Dhaka",
    text: "The AC technician arrived on time, showed me the dirty coils before cleaning, and the cooling improved immediately. Very transparent.",
  },
  {
    name: "Sadia Islam",
    area: "Banani, Dhaka",
    text: "Loved the pay-after-service model. The final amount was shown before I clicked Pay Now, and the Stripe receipt came instantly.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [services, setServices] = React.useState<Service[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    api<ServiceListResponse>("/api/services?limit=6&sort=newest", { auth: false })
      .then((data) => {
        if (active) setServices(data.services);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/services?search=${encodeURIComponent(value)}` : "/services");
  }

  return (
    <>
      {/* Hero */}
      <section className="fm-hero-bg relative overflow-hidden border-b">
        <div className="fm-dot-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]" />
        <div className="fm-wrap relative grid items-center gap-12 py-14 lg:grid-cols-2 lg:gap-16 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-background/80 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm backdrop-blur">
              <Sparkles className="size-3.5" />
              Verified technicians · Pay after completion
            </span>

            <h1 className="mt-5 text-4xl leading-[1.08] font-bold sm:text-5xl lg:text-[3.5rem]">
              Broken device? Get it fixed by{" "}
              <span className="bg-gradient-to-r from-primary via-teal-600 to-emerald-600 bg-clip-text text-transparent dark:from-primary dark:via-teal-300 dark:to-emerald-300">
                verified technicians
              </span>
              .
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              From cracked phone screens to AC servicing and home wiring — book a trusted
              FixMate professional in minutes, track the job live, and pay only when it&apos;s done.
            </p>

            <form onSubmit={handleSearch} className="mt-7 flex max-w-xl items-center gap-2 rounded-2xl border bg-background p-2 shadow-lg shadow-primary/5">
              <Search className="ml-2.5 size-5 shrink-0 text-muted-foreground" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try “iPhone screen”, “AC servicing”, “laptop”…"
                aria-label="Search repair services"
                className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground sm:text-base"
              />
              <Button type="submit" size="lg" className="h-10 shrink-0 rounded-xl px-5">
                Search
              </Button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-muted-foreground">Popular:</span>
              {["Smartphone", "AC", "Laptop & PC", "TV"].map((item) => (
                <Link
                  key={item}
                  href={`/services?category=${encodeURIComponent(item)}`}
                  className="rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {item}
                </Link>
              ))}
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {["Background-verified pros", "Transparent final price", "30-day service warranty"].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-primary" /> {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="absolute -top-6 -right-4 -z-10 size-40 rounded-full bg-primary/15 blur-2xl" />
            <div className="absolute -bottom-8 -left-6 -z-10 size-48 rounded-full bg-amber-300/25 blur-2xl" />
            <div className="overflow-hidden rounded-[2rem] border bg-card p-2 shadow-2xl shadow-primary/10">
              <img
                src="https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=1200&q=75"
                alt="FixMate technician repairing a device"
                className="aspect-[4/3] w-full rounded-[1.6rem] object-cover"
              />
            </div>

            <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl border bg-card/95 px-4 py-3 shadow-xl backdrop-blur sm:left-8">
              <span className="grid size-10 place-items-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <BadgeCheck className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">Job completed</p>
                <p className="text-xs text-muted-foreground">Paid only after service</p>
              </div>
            </div>

            <div className="absolute -top-4 right-2 rounded-2xl border bg-card/95 px-4 py-3 shadow-xl backdrop-blur sm:right-6">
              <div className="flex items-center gap-1 text-amber-500">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="size-3.5 fill-current" />
                ))}
              </div>
              <p className="mt-1 text-sm font-semibold">4.8 / 5 average rating</p>
              <p className="text-xs text-muted-foreground">from 900+ happy customers</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-b bg-background">
        <div className="fm-wrap grid grid-cols-2 gap-6 py-8 sm:grid-cols-4">
          {[
            ["2,400+", "Repair jobs completed"],
            ["180+", "Verified technicians"],
            ["7", "Repair categories"],
            ["100%", "Pay after service"],
          ].map(([value, label]) => (
            <div key={label} className="text-center sm:text-left">
              <p className="text-2xl font-bold text-primary sm:text-3xl">{value}</p>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured services */}
      <section className="py-16 lg:py-20">
        <div className="fm-wrap">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold tracking-wide text-primary uppercase">Latest services</p>
              <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Featured repair services</h2>
              <p className="mt-3 text-muted-foreground">
                Freshly approved services from our verified technicians, ready to book today.
              </p>
            </div>
            <Button variant="outline" className="h-10 rounded-full px-5" render={<Link href="/services" />} nativeButton={false}>
              View all services <ArrowRight className="size-4" />
            </Button>
          </div>

          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, index) => <ServiceCardSkeleton key={index} />)
              : services.length
                ? services.map((service) => <ServiceCard key={service._id} service={service} />)
                : (
                  <div className="col-span-full rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
                    No services have been approved yet. Please check back soon.
                  </div>
                )}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y bg-card/60 py-16 lg:py-20">
        <div className="fm-wrap">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">Simple process</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">How FixMate works</h2>
            <p className="mt-3 text-muted-foreground">
              Four clear steps from a broken device to a job well done — with no surprises on the bill.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <div
                key={step.title}
                className="group fm-card-hover relative rounded-2xl border bg-background p-6 shadow-sm"
              >
                <span className="absolute top-5 right-5 text-4xl font-bold text-primary/10 transition-colors group-hover:text-primary/20">
                  0{index + 1}
                </span>
                <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <step.icon className="size-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                {index < STEPS.length - 1 && (
                  <ArrowRight
                    className="pointer-events-none absolute top-1/2 -right-4 z-10 hidden size-5 -translate-y-1/2 text-primary/40 lg:block"
                    aria-hidden="true"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular categories */}
      <section className="py-16 lg:py-20">
        <div className="fm-wrap">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">What we fix</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Popular categories</h2>
            <p className="mt-3 text-muted-foreground">
              Pick a category to see approved services and starting prices near you.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {CATEGORIES.map((category) => (
              <Link
                key={category}
                href={`/services?category=${encodeURIComponent(category)}`}
                className="group fm-card-hover flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <CategoryIcon category={category} className="size-6" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{category}</p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                    Explore <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                  </p>
                </div>
              </Link>
            ))}

            <Link
              href="/services"
              className="group fm-card-hover flex items-center gap-4 rounded-2xl border border-primary/25 bg-primary/5 p-5 shadow-sm"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
                <Wrench className="size-6" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-primary">All services</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                  Browse everything <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Why choose us + testimonials */}
      <section className="border-t bg-card/60 py-16 lg:py-20">
        <div className="fm-wrap">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-sm font-semibold tracking-wide text-primary uppercase">Why FixMate</p>
              <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                Repair peace of mind, built into every job
              </h2>
              <p className="mt-4 text-muted-foreground">
                No more guessing who to trust or paying before the work is done. Every FixMate job is
                visible from request to payment.
              </p>

              <ul className="mt-7 space-y-5">
                {[
                  { icon: ShieldCheck, title: "Verified & moderated technicians", text: "Every service is reviewed and approved by our admin team before it goes live." },
                  { icon: CalendarCheck, title: "Live job status tracking", text: "Follow your repair from requested to accepted, in progress and completed." },
                  { icon: CreditCard, title: "Pay only after completion", text: "The final amount is set by the technician on completion and paid securely via Stripe." },
                ].map((item) => (
                  <li key={item.title} className="flex gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                      <item.icon className="size-5" />
                    </span>
                    <div>
                      <h3 className="font-semibold">{item.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-5 lg:col-span-7">
              {TESTIMONIALS.map((item) => (
                <figure key={item.name} className="rounded-2xl border bg-background p-6 shadow-sm">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star key={index} className="size-4 fill-current" />
                    ))}
                  </div>
                  <blockquote className="mt-3 text-sm leading-relaxed text-foreground/90 sm:text-base">
                    “{item.text}”
                  </blockquote>
                  <figcaption className="mt-4 flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {item.name.charAt(0)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{item.name}</p>
                      <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="size-3" /> {item.area}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="py-16 lg:py-20">
        <div className="fm-wrap">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[oklch(0.32_0.065_190)] via-[oklch(0.28_0.055_195)] to-[oklch(0.22_0.045_210)] px-6 py-12 text-center text-white shadow-2xl shadow-primary/15 sm:px-12 sm:py-16">
            <div className="fm-dot-grid pointer-events-none absolute inset-0 opacity-25" />
            <div className="absolute -top-16 -right-10 size-56 rounded-full bg-primary/35 blur-3xl" />
            <div className="absolute -bottom-20 -left-10 size-56 rounded-full bg-amber-300/25 blur-3xl" />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-3xl font-bold text-white sm:text-4xl">Ready to get it fixed?</h2>
              <p className="mt-3 text-white/80">
                Browse trusted repair services near you, or join FixMate as a technician and grow your
                repair business.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Button size="lg" className="h-11 rounded-full px-6" render={<Link href="/services" />} nativeButton={false}>
                  Browse Services <ArrowRight className="size-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-11 rounded-full border-white/30 bg-white/10 px-6 text-white hover:bg-white/20 hover:text-white dark:border-white/30 dark:bg-white/10"
                  render={<Link href="/sign-up" />}
                  nativeButton={false}
                >
                  Join as a Technician
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

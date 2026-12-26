import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export const metadata = {
  title: "How It Works",
  description:
    "Learn how FixMate connects customers with verified repair technicians — request, track and pay only after completion.",
};

const STEPS = [
  {
    icon: Search,
    title: "1. Find a service",
    text: "Browse approved repair services across smartphone, laptop, AC, refrigerator, TV, washing machine and electrical categories. Filter by service mode, area or price — every listing is reviewed by our admin team first.",
  },
  {
    icon: ClipboardList,
    title: "2. Send a repair request",
    text: "Open a service and tell the technician what is wrong, your address and a preferred date. The request appears instantly in the technician's dashboard, and you can cancel it free of charge while it is still requested.",
  },
  {
    icon: CalendarCheck,
    title: "3. Track every step",
    text: "The technician accepts or rejects your request, then moves the job through accepted → in progress → completed. You can see the current status and complete history in My Bookings at any time.",
  },
  {
    icon: CreditCard,
    title: "4. Pay after completion",
    text: "Only when the job is completed does a Pay Now button appear. The technician sets the final amount before completing, you pay securely with Stripe, and your receipt is stored in Payment History.",
  },
];

const TRUST = [
  { icon: ShieldCheck, title: "Admin-approved services", text: "Technicians submit their services, but nothing goes public until an admin approves it. Edited services are re-checked." },
  { icon: BadgeCheck, title: "Verified technicians", text: "Every technician profile shows their name, service area and experience so you know who is coming." },
  { icon: CreditCard, title: "No advance payment", text: "Pay only after the work is delivered. Completed bookings are paid individually through Stripe Checkout." },
];

export default function AboutPage() {
  return (
    <div>
      <section className="fm-hero-bg border-b">
        <div className="fm-wrap py-14 text-center lg:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/70 px-3.5 py-1.5 text-xs font-semibold text-primary">
            <Wrench className="size-3.5" /> How FixMate works
          </span>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Trusted repairs without the guesswork
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            In Bangladesh and around the world, finding a reliable repair technician is hard — and
            once you hand over a device, you rarely know what is happening. FixMate fixes both
            problems with clear listings, live status tracking and pay-after-service.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="lg" className="h-11 rounded-full px-6" render={<Link href="/services" />} nativeButton={false}>
              Browse Services <ArrowRight className="size-4" />
            </Button>
            <Button size="lg" variant="outline" className="h-11 rounded-full px-6" render={<Link href="/sign-up" />} nativeButton={false}>
              Create an account
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="fm-wrap">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">Step by step</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">From broken to fixed in four steps</h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {STEPS.map((step) => (
              <div key={step.title} className="flex gap-4 rounded-2xl border bg-card p-6 shadow-sm">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <step.icon className="size-6" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y bg-card/60 py-16 lg:py-20">
        <div className="fm-wrap">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">Why it&apos;s safe</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Built on trust at every step</h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TRUST.map((item) => (
              <div key={item.title} className="rounded-2xl border bg-background p-6 shadow-sm">
                <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <item.icon className="size-6" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="fm-wrap grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border bg-card p-8 shadow-sm">
            <h2 className="text-2xl font-bold">For customers</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Create a free customer account, browse approved services and send a repair request in
              under a minute. Track the job status, cancel while it is still requested, and pay only
              once the technician completes the work.
            </p>
            <Button className="mt-6 rounded-full" render={<Link href="/sign-up" />} nativeButton={false}>
              Sign up as a customer
            </Button>
          </div>
          <div className="rounded-3xl border bg-card p-8 shadow-sm">
            <h2 className="text-2xl font-bold">For technicians</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Showcase your skills with a professional listing for each repair service you offer.
              Manage incoming requests, move jobs through your pipeline, set the final amount on
              completion and get paid online — no chasing customers for cash.
            </p>
            <Button variant="outline" className="mt-6 rounded-full" render={<Link href="/sign-up" />} nativeButton={false}>
              Join as a technician
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

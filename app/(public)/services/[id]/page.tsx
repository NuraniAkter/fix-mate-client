"use client";

import * as React from "react";
import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  ChevronRight,
  Clock,
  MapPin,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoryIcon } from "@/components/site/category-icon";
import { RequestRepairDialog } from "@/components/site/request-repair-dialog";
import { ApiError, api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatUSD } from "@/lib/constants";
import type { Role, Service } from "@/lib/types";

export default function ServiceDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [service, setService] = React.useState<Service | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [missing, setMissing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setMissing(false);
    setError(null);
    api<Service>(`/api/services/${params.id}`, { auth: false })
      .then((data) => {
        if (active) setService(data);
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 404) setMissing(true);
        else setError(err instanceof Error ? err.message : "Could not load this service");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.id]);

  const user = session?.user as
    | { id: string; name: string; email: string; role?: Role; phone?: string; area?: string }
    | undefined;
  const role = user?.role;

  if (missing) notFound();

  function handleRequestClick() {
    if (!user) {
      toast.info("Please sign in as a customer to request this repair");
      router.push(`/sign-in?next=${encodeURIComponent(`/services/${params.id}`)}`);
      return;
    }
    setDialogOpen(true);
  }

  if (loading) {
    return (
      <div className="fm-wrap py-10">
        <Skeleton className="h-4 w-48" />
        <div className="mt-6 grid gap-8 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-3">
            <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-24 w-full" />
          </div>
          <Skeleton className="h-96 w-full rounded-2xl lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="fm-wrap py-20 text-center">
        <h1 className="text-2xl font-bold">Could not load this service</h1>
        <p className="mt-2 text-muted-foreground">{error ?? "Something went wrong."}</p>
        <Button className="mt-6" onClick={() => router.refresh()}>
          Try again
        </Button>
      </div>
    );
  }

  const technician = service.technician;

  return (
    <div className="pb-16">
      <div className="border-b bg-card/60">
        <div className="fm-wrap flex flex-wrap items-center gap-1.5 py-4 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="size-3.5" />
          <Link href="/services" className="hover:text-foreground">Services</Link>
          <ChevronRight className="size-3.5" />
          <span className="truncate font-medium text-foreground">{service.title}</span>
        </div>
      </div>

      <div className="fm-wrap grid gap-8 pt-8 lg:grid-cols-5 lg:gap-10">
        <div className="lg:col-span-3">
          <div className="overflow-hidden rounded-3xl border bg-card p-2 shadow-sm">
            <img
              src={service.image}
              alt={service.title}
              className="aspect-[16/10] w-full rounded-[1.35rem] object-cover"
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="rounded-full px-3 py-1">
              <CategoryIcon category={service.category} className="size-3.5 text-primary" />
              {service.category}
            </Badge>
            <Badge variant="secondary" className="rounded-full px-3 py-1">
              <MapPin className="size-3.5 text-primary" /> {service.serviceMode}
            </Badge>
            <Badge variant="secondary" className="rounded-full px-3 py-1">
              <Clock className="size-3.5 text-primary" /> {service.estimatedDuration}
            </Badge>
          </div>

          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{service.title}</h1>

          <div className="mt-6 rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-semibold">About this service</h2>
            <p className="mt-3 leading-relaxed whitespace-pre-line text-muted-foreground">
              {service.description}
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Wrench, label: "Service mode", value: service.serviceMode },
              { icon: MapPin, label: "Service area", value: service.serviceArea },
              { icon: CalendarClock, label: "Estimated duration", value: service.estimatedDuration },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border bg-card p-5 shadow-sm">
                <item.icon className="size-5 text-primary" />
                <p className="mt-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  {item.label}
                </p>
                <p className="mt-1 font-semibold">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-5 text-sm">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
            <p className="text-muted-foreground">
              <span className="font-semibold text-foreground">Pay after completion.</span> You are
              never charged when sending a request. Once the technician finishes the job and sets
              the final amount, you pay securely through Stripe.
            </p>
          </div>
        </div>

        {/* Sticky booking + technician panel */}
        <aside className="lg:col-span-2">
          <div className="space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl border bg-card p-6 shadow-sm">
              <p className="text-sm text-muted-foreground">Starting price</p>
              <p className="mt-1 text-4xl font-bold text-primary">{formatUSD(service.basePrice)}</p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Final amount is confirmed by the technician when the job is completed.
              </p>

              <div className="mt-5">
                {isPending ? (
                  <Button className="h-11 w-full rounded-xl" disabled>
                    Loading…
                  </Button>
                ) : !user ? (
                  <>
                    <Button className="h-11 w-full rounded-xl" onClick={handleRequestClick}>
                      Request Repair
                    </Button>
                    <p className="mt-2.5 text-center text-xs text-muted-foreground">
                      You will be asked to sign in first.
                    </p>
                  </>
                ) : role === "customer" ? (
                  <>
                    <Button className="h-11 w-full rounded-xl" onClick={handleRequestClick}>
                      Request Repair
                    </Button>
                    <p className="mt-2.5 text-center text-xs text-muted-foreground">
                      Free to request · Pay only after completion
                    </p>
                  </>
                ) : (
                  <>
                    <Button className="h-11 w-full rounded-xl" disabled>
                      Request Repair
                    </Button>
                    <p className="mt-2.5 rounded-lg bg-amber-50 px-3 py-2 text-center text-xs font-medium text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                      Only customers can request a repair. You are signed in as {role}.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="rounded-2xl border bg-card p-6 shadow-sm">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Your technician
              </p>
              <div className="mt-4 flex items-center gap-3">
                {technician?.image ? (
                  <img
                    src={technician.image}
                    alt={technician.name}
                    className="size-14 rounded-2xl border object-cover"
                  />
                ) : (
                  <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-lg font-semibold text-primary">
                    {service.technicianName.charAt(0)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-semibold">{service.technicianName}</p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-primary">
                    <BadgeCheck className="size-3.5" /> Verified FixMate technician
                  </p>
                </div>
              </div>

              {technician?.area && (
                <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="size-4 text-primary" /> Based in {technician.area}
                </p>
              )}
              {technician?.bio && (
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{technician.bio}</p>
              )}
            </div>

            <Button
              variant="ghost"
              className="w-full justify-start rounded-xl"
              render={<Link href="/services" />}
              nativeButton={false}
            >
              <ArrowLeft className="size-4" /> Back to all services
            </Button>
          </div>
        </aside>
      </div>

      {service && user && role === "customer" && (
        <RequestRepairDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          service={service}
          customer={{ name: user.name, email: user.email, phone: user.phone, area: user.area }}
        />
      )}
    </div>
  );
}

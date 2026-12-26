"use client";

import * as React from "react";
import Link from "next/link";
import {
  CalendarDays,
  ClipboardList,
  CreditCard,
  MapPin,
  Phone,
  Plus,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingTimeline } from "@/components/shared/booking-timeline";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ApiError, api } from "@/lib/api";
import { BOOKING_STATUSES, STATUS_LABELS, formatDate, formatUSD } from "@/lib/constants";
import type { Booking } from "@/lib/types";
import { cn } from "@/lib/utils";

const FILTERS = ["all", ...BOOKING_STATUSES] as const;
type Filter = (typeof FILTERS)[number];

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<Filter>("all");

  const [cancelTarget, setCancelTarget] = React.useState<Booking | null>(null);
  const [cancelling, setCancelling] = React.useState(false);
  const [payingId, setPayingId] = React.useState<string | null>(null);

  const load = React.useCallback(() => {
    setLoading(true);
    setLoadError(null);
    api<Booking[]>("/api/bookings/my")
      .then(setBookings)
      .catch((err: Error) => setLoadError(err.message || "Could not load your bookings"))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const counts = React.useMemo(() => {
    const map: Record<string, number> = { all: bookings.length };
    for (const status of BOOKING_STATUSES) {
      map[status] = bookings.filter((b) => b.status === status).length;
    }
    return map;
  }, [bookings]);

  const visible = React.useMemo(
    () => (filter === "all" ? bookings : bookings.filter((b) => b.status === filter)),
    [bookings, filter]
  );

  async function confirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const updated = await api<Booking>(`/api/bookings/${cancelTarget._id}/cancel`, {
        method: "PATCH",
      });
      setBookings((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
      toast.success("Booking cancelled");
      setCancelTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel the booking");
    } finally {
      setCancelling(false);
    }
  }

  async function handlePay(booking: Booking) {
    setPayingId(booking._id);
    try {
      const result = await api<{ url: string; sessionId: string }>(
        "/api/payments/create-checkout-session",
        { method: "POST", body: { bookingId: booking._id } }
      );
      if (!result.url) throw new ApiError("Checkout session did not return a URL", 500);
      window.location.assign(result.url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start checkout");
      setPayingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">My Bookings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track every repair request, follow its progress and pay once the job is completed.
          </p>
        </div>
        <Button className="h-10 rounded-xl" render={<Link href="/services" />} nativeButton={false}>
          <Plus className="size-4" /> New Request
        </Button>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter bookings by status">
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={filter === item}
            onClick={() => setFilter(item)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm",
              filter === item
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
            )}
          >
            {item === "all" ? "All" : STATUS_LABELS[item]}
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                filter === item ? "bg-primary-foreground/20" : "bg-muted"
              )}
            >
              {counts[item] ?? 0}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-64 w-full rounded-2xl" />
          ))}
        </div>
      ) : loadError ? (
        <EmptyState
          icon={ClipboardList}
          title="Could not load your bookings"
          description={loadError}
          action={<Button onClick={load}>Try again</Button>}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={filter === "all" ? "No repair requests yet" : `No ${STATUS_LABELS[filter]?.toLowerCase()} bookings`}
          description={
            filter === "all"
              ? "Find a verified technician and send your first repair request. You only pay after the job is completed."
              : "Try a different status filter, or send a new repair request."
          }
          action={
            filter === "all" ? (
              <Button render={<Link href="/services" />} nativeButton={false}>
                Browse Services
              </Button>
            ) : (
              <Button variant="outline" onClick={() => setFilter("all")}>
                Show all bookings
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {visible.map((booking) => {
            const canCancel = booking.status === "requested";
            const canPay = booking.status === "completed" && booking.paymentStatus === "unpaid";
            const amount = booking.finalAmount ?? booking.basePrice;

            return (
              <article key={booking._id} className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <img
                    src={booking.serviceImage}
                    alt={booking.serviceTitle}
                    className="h-32 w-full shrink-0 rounded-xl border object-cover sm:size-28"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="text-lg font-semibold">
                          <Link
                            href={`/services/${booking.serviceId}`}
                            className="hover:text-primary hover:underline"
                          >
                            {booking.serviceTitle}
                          </Link>
                        </h2>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          Technician: <span className="font-medium text-foreground">{booking.technicianName}</span>
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={booking.status} />
                        {booking.status === "completed" && (
                          <StatusBadge status={booking.paymentStatus} />
                        )}
                      </div>
                    </div>

                    <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                      <div className="flex items-start gap-2">
                        <CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" />
                        <div>
                          <dt className="text-xs text-muted-foreground">Preferred date</dt>
                          <dd className="font-medium">{formatDate(booking.preferredDate)}</dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Phone className="mt-0.5 size-4 shrink-0 text-primary" />
                        <div>
                          <dt className="text-xs text-muted-foreground">Contact phone</dt>
                          <dd className="font-medium">{booking.customerPhone}</dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 sm:col-span-2">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                        <div>
                          <dt className="text-xs text-muted-foreground">Service address</dt>
                          <dd className="font-medium">{booking.address}</dd>
                        </div>
                      </div>
                    </dl>

                    <p className="mt-3 rounded-xl bg-muted/60 p-3 text-sm leading-relaxed text-muted-foreground">
                      {booking.problemDescription}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-5 border-t pt-5 lg:grid-cols-5">
                  <div className="lg:col-span-3">
                    <BookingTimeline booking={booking} />
                  </div>
                  <div className="flex flex-col justify-between gap-3 lg:col-span-2 lg:items-end">
                    <div className="text-left lg:text-right">
                      <p className="text-xs text-muted-foreground">
                        {booking.status === "completed" ? "Final amount" : "Starting price"}
                      </p>
                      <p className="text-2xl font-bold text-primary">{formatUSD(amount)}</p>
                      {booking.status === "completed" && booking.paymentStatus === "unpaid" && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Final amount confirmed on completion
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {canCancel && (
                        <Button
                          variant="destructive"
                          className="h-9 rounded-xl"
                          onClick={() => setCancelTarget(booking)}
                        >
                          <XCircle className="size-4" /> Cancel Request
                        </Button>
                      )}
                      {canPay && (
                        <Button
                          className="h-9 rounded-xl"
                          disabled={payingId === booking._id}
                          onClick={() => handlePay(booking)}
                        >
                          <CreditCard className="size-4" />
                          {payingId === booking._id ? "Redirecting to Stripe…" : `Pay ${formatUSD(amount)}`}
                        </Button>
                      )}
                      {booking.paymentStatus === "paid" && (
                        <Button
                          variant="outline"
                          className="h-9 rounded-xl"
                          render={<Link href="/dashboard/customer/payments" />}
                          nativeButton={false}
                        >
                          View receipt
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !cancelling) setCancelTarget(null);
        }}
        title="Cancel this repair request?"
        description={
          cancelTarget
            ? `“${cancelTarget.serviceTitle}” will be cancelled and ${cancelTarget.technicianName} will no longer see it. You can send a new request later.`
            : ""
        }
        confirmLabel="Yes, cancel request"
        cancelLabel="Keep request"
        destructive
        loading={cancelling}
        onConfirm={confirmCancel}
      />
    </div>
  );
}

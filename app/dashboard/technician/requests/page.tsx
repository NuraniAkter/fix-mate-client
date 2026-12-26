"use client";

import * as React from "react";
import {
  CalendarDays,
  CheckCircle2,
  Inbox,
  MapPin,
  Phone,
  Play,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { BookingTimeline } from "@/components/shared/booking-timeline";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { api } from "@/lib/api";
import { BOOKING_STATUSES, STATUS_LABELS, formatDate, formatUSD } from "@/lib/constants";
import type { Booking, BookingStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const FILTERS = ["all", ...BOOKING_STATUSES] as const;
type Filter = (typeof FILTERS)[number];

const ACTION_LABELS: Partial<Record<BookingStatus, string>> = {
  requested: "Waiting for your response",
  accepted: "Ready to start",
  "in-progress": "In progress",
};

export default function TechnicianRequestsPage() {
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<Filter>("all");

  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = React.useState<Booking | null>(null);
  const [rejecting, setRejecting] = React.useState(false);

  const [completeTarget, setCompleteTarget] = React.useState<Booking | null>(null);
  const [finalAmount, setFinalAmount] = React.useState("");
  const [amountError, setAmountError] = React.useState<string | null>(null);
  const [completing, setCompleting] = React.useState(false);

  const load = React.useCallback(() => {
    setLoading(true);
    setLoadError(null);
    api<Booking[]>("/api/bookings/technician")
      .then(setBookings)
      .catch((err: Error) => setLoadError(err.message || "Could not load requests"))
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

  function replaceBooking(updated: Booking) {
    setBookings((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
  }

  async function moveStatus(booking: Booking, status: BookingStatus, successMessage: string) {
    setBusyId(booking._id);
    try {
      const updated = await api<Booking>(`/api/bookings/${booking._id}/status`, {
        method: "PATCH",
        body: { status },
      });
      replaceBooking(updated);
      toast.success(successMessage);
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the booking");
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function confirmReject() {
    if (!rejectTarget) return;
    setRejecting(true);
    const ok = await moveStatus(rejectTarget, "rejected", "Request rejected");
    setRejecting(false);
    if (ok) setRejectTarget(null);
  }

  function openComplete(booking: Booking) {
    setCompleteTarget(booking);
    setFinalAmount(String(booking.finalAmount ?? booking.basePrice ?? ""));
    setAmountError(null);
  }

  async function confirmComplete(event: React.FormEvent) {
    event.preventDefault();
    if (!completeTarget) return;
    const amount = Number(finalAmount);
    if (!finalAmount.trim() || !Number.isFinite(amount) || amount <= 0) {
      setAmountError("Enter a final amount greater than 0");
      return;
    }

    setCompleting(true);
    try {
      const updated = await api<Booking>(`/api/bookings/${completeTarget._id}/status`, {
        method: "PATCH",
        body: { status: "completed", finalAmount: Math.round(amount * 100) / 100 },
      });
      replaceBooking(updated);
      toast.success("Job marked completed — the customer can now pay");
      setCompleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not complete the booking");
    } finally {
      setCompleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Repair Requests</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Accept or reject new requests, then move each job through accepted → in progress →
          completed.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter requests by status">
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
          icon={Inbox}
          title="Could not load requests"
          description={loadError}
          action={<Button onClick={load}>Try again</Button>}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={filter === "all" ? "No repair requests yet" : `No ${STATUS_LABELS[filter]?.toLowerCase()} requests`}
          description={
            filter === "all"
              ? "When a customer requests one of your approved services, it will show up here with their contact details and problem description."
              : "Try a different status filter to see other requests."
          }
          action={
            filter !== "all" ? (
              <Button variant="outline" onClick={() => setFilter("all")}>
                Show all requests
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {visible.map((booking) => {
            const busy = busyId === booking._id;
            const amount = booking.finalAmount ?? booking.basePrice;

            return (
              <article key={booking._id} className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row">
                  <img
                    src={booking.serviceImage}
                    alt={booking.serviceTitle}
                    className="h-32 w-full shrink-0 rounded-xl border object-cover lg:size-24"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h2 className="text-lg font-semibold">{booking.serviceTitle}</h2>
                        <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                          <UserRound className="size-4 text-primary" /> {booking.customerName}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={booking.status} />
                        {booking.status === "completed" && (
                          <StatusBadge status={booking.paymentStatus} />
                        )}
                      </div>
                    </div>

                    <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                      <div className="flex items-start gap-2">
                        <Phone className="mt-0.5 size-4 shrink-0 text-primary" />
                        <div>
                          <dt className="text-xs text-muted-foreground">Customer phone</dt>
                          <dd className="font-medium">
                            <a href={`tel:${booking.customerPhone}`} className="hover:text-primary hover:underline">
                              {booking.customerPhone}
                            </a>
                          </dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" />
                        <div>
                          <dt className="text-xs text-muted-foreground">Preferred date</dt>
                          <dd className="font-medium">{formatDate(booking.preferredDate)}</dd>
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
                      “{booking.problemDescription}”
                    </p>
                  </div>

                  <div className="flex w-full shrink-0 flex-col gap-3 border-t pt-4 lg:w-56 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {booking.status === "completed" ? "Final amount" : "Starting price"}
                      </p>
                      <p className="text-2xl font-bold text-primary">{formatUSD(amount)}</p>
                      {ACTION_LABELS[booking.status] && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {ACTION_LABELS[booking.status]}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      {booking.status === "requested" && (
                        <>
                          <Button
                            className="h-9 rounded-xl"
                            disabled={busy}
                            onClick={() => moveStatus(booking, "accepted", "Request accepted")}
                          >
                            {busy ? <Spinner /> : <CheckCircle2 className="size-4" />}
                            Accept Request
                          </Button>
                          <Button
                            variant="destructive"
                            className="h-9 rounded-xl"
                            disabled={busy}
                            onClick={() => setRejectTarget(booking)}
                          >
                            <XCircle className="size-4" /> Reject
                          </Button>
                        </>
                      )}

                      {booking.status === "accepted" && (
                        <Button
                          className="h-9 rounded-xl"
                          disabled={busy}
                          onClick={() => moveStatus(booking, "in-progress", "Job marked as in progress")}
                        >
                          {busy ? <Spinner /> : <Play className="size-4" />}
                          Start Job
                        </Button>
                      )}

                      {booking.status === "in-progress" && (
                        <Button
                          className="h-9 rounded-xl"
                          onClick={() => openComplete(booking)}
                        >
                          <CheckCircle2 className="size-4" /> Mark Completed
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5 border-t pt-5">
                  <BookingTimeline booking={booking} />
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !rejecting) setRejectTarget(null);
        }}
        title="Reject this repair request?"
        description={
          rejectTarget
            ? `${rejectTarget.customerName}'s request for “${rejectTarget.serviceTitle}” will be marked as rejected. This cannot be undone.`
            : ""
        }
        confirmLabel="Reject request"
        cancelLabel="Keep request"
        destructive
        loading={rejecting}
        onConfirm={confirmReject}
      />

      <Dialog
        open={Boolean(completeTarget)}
        onOpenChange={(open) => {
          if (!open && !completing) setCompleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Complete job & set final amount</DialogTitle>
            <DialogDescription>
              {completeTarget
                ? `Confirm the job “${completeTarget.serviceTitle}” for ${completeTarget.customerName} is finished. The customer will be asked to pay this exact amount through Stripe.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={confirmComplete} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="final-amount">Final amount (USD)</Label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">
                  $
                </span>
                <Input
                  id="final-amount"
                  type="number"
                  min="1"
                  step="0.01"
                  inputMode="decimal"
                  autoFocus
                  className="h-10 pl-7"
                  value={finalAmount}
                  aria-invalid={Boolean(amountError)}
                  onChange={(event) => {
                    setFinalAmount(event.target.value);
                    setAmountError(null);
                  }}
                />
              </div>
              {amountError ? (
                <p className="text-xs text-destructive">{amountError}</p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Starting price was {completeTarget ? formatUSD(completeTarget.basePrice) : "—"}. Adjust
                  it for parts or extra work if needed.
                </p>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={completing}
                onClick={() => setCompleteTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={completing}>
                {completing && <Spinner />}
                Complete Job
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

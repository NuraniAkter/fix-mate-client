"use client";

import * as React from "react";
import {
  CalendarDays,
  ClipboardList,
  Eye,
  MapPin,
  Phone,
  Search,
  UserRound,
  Wrench,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingTimeline } from "@/components/shared/booking-timeline";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { api } from "@/lib/api";
import { BOOKING_STATUSES, STATUS_LABELS, formatDate, formatDateTime, formatUSD } from "@/lib/constants";
import type { Booking } from "@/lib/types";
import { cn } from "@/lib/utils";

const FILTERS = ["all", ...BOOKING_STATUSES] as const;
type Filter = (typeof FILTERS)[number];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<Filter>("all");
  const [search, setSearch] = React.useState("");
  const [selected, setSelected] = React.useState<Booking | null>(null);

  const load = React.useCallback(() => {
    setLoading(true);
    setLoadError(null);
    api<Booking[]>("/api/admin/bookings")
      .then(setBookings)
      .catch((err: Error) => setLoadError(err.message || "Could not load bookings"))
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

  const visible = React.useMemo(() => {
    const term = search.trim().toLowerCase();
    return bookings.filter((booking) => {
      if (filter !== "all" && booking.status !== filter) return false;
      if (!term) return true;
      return (
        booking.serviceTitle.toLowerCase().includes(term) ||
        booking.customerName.toLowerCase().includes(term) ||
        booking.customerEmail.toLowerCase().includes(term) ||
        booking.technicianName.toLowerCase().includes(term)
      );
    });
  }, [bookings, filter, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">All Bookings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Follow every repair request across customers and technicians, from requested to paid.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by service, customer or technician…"
            aria-label="Search bookings"
            className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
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
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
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
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : loadError ? (
        <EmptyState
          icon={ClipboardList}
          title="Could not load bookings"
          description={loadError}
          action={<Button onClick={load}>Try again</Button>}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No bookings match your filters"
          description="Try a different status or search term to see more bookings."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setFilter("all");
                setSearch("");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border bg-card shadow-sm xl:block">
            <div className="overflow-x-auto">
              <table className="w-full table-fixed text-left text-[13px]">
                <colgroup>
                  <col className="w-[21%]" />
                  <col className="w-[24%]" />
                  <col className="w-[11%]" />
                  <col className="w-[12%]" />
                  <col className="w-[8%]" />
                  <col className="w-[13%]" />
                  <col className="w-[11%]" />
                </colgroup>
                <thead className="border-b bg-muted/50 text-[11px] tracking-wide text-muted-foreground uppercase">
                  <tr>
                    <th className="px-2.5 py-2.5 font-medium">Service</th>
                    <th className="px-2.5 py-2.5 font-medium">Customer</th>
                    <th className="px-2.5 py-2.5 font-medium">Technician</th>
                    <th className="px-2.5 py-2.5 leading-tight font-medium">Preferred date</th>
                    <th className="px-2.5 py-2.5 text-right font-medium">Amount</th>
                    <th className="px-2.5 py-2.5 font-medium">Status</th>
                    <th className="px-2.5 py-2.5 text-right font-medium">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {visible.map((booking) => (
                    <tr key={booking._id} className="hover:bg-muted/30">
                      <td className="px-2.5 py-2.5">
                        <p className="truncate font-medium" title={booking.serviceTitle}>
                          {booking.serviceTitle}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {booking.category}
                        </p>
                      </td>
                      <td className="px-2.5 py-2.5">
                        <p className="truncate font-medium" title={booking.customerName}>
                          {booking.customerName}
                        </p>
                        <p
                          className="truncate text-[11px] text-muted-foreground"
                          title={booking.customerEmail}
                        >
                          {booking.customerEmail}
                        </p>
                      </td>
                      <td className="px-2.5 py-2.5 text-muted-foreground">
                        <p className="truncate" title={booking.technicianName}>
                          {booking.technicianName}
                        </p>
                      </td>
                      <td className="px-2.5 py-2.5 text-xs whitespace-nowrap text-muted-foreground">
                        {formatDate(booking.preferredDate)}
                      </td>
                      <td className="px-2.5 py-2.5 text-right">
                        <p className="text-xs font-semibold whitespace-nowrap">
                          {formatUSD(booking.finalAmount ?? booking.basePrice)}
                        </p>
                        {booking.status === "completed" && (
                          <p className="text-[11px] text-muted-foreground capitalize">
                            {booking.paymentStatus}
                          </p>
                        )}
                      </td>
                      <td className="px-2.5 py-2.5">
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge
                            status={booking.status}
                            className="px-2 text-[11px]"
                          />
                          {booking.status === "completed" && (
                            <StatusBadge
                              status={booking.paymentStatus}
                              className="px-2 text-[11px]"
                            />
                          )}
                        </div>
                      </td>
                      <td className="px-2.5 py-2.5 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 rounded-full px-2.5 text-xs"
                          onClick={() => setSelected(booking)}
                        >
                          <Eye className="size-3.5" /> View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 xl:hidden">
            {visible.map((booking) => (
              <button
                key={booking._id}
                type="button"
                onClick={() => setSelected(booking)}
                className="block w-full rounded-2xl border bg-card p-4 text-left shadow-sm transition-colors hover:border-primary/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{booking.serviceTitle}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {booking.customerName} → {booking.technicianName}
                    </p>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-xs text-muted-foreground">
                    Preferred {formatDate(booking.preferredDate)}
                  </span>
                  <span className="font-semibold">
                    {formatUSD(booking.finalAmount ?? booking.basePrice)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.serviceTitle}</DialogTitle>
                <DialogDescription>
                  Booked on {formatDateTime(selected.createdAt)} · {selected.category}
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={selected.status} />
                {selected.status === "completed" && <StatusBadge status={selected.paymentStatus} />}
                <span className="ml-auto text-lg font-bold text-primary">
                  {formatUSD(selected.finalAmount ?? selected.basePrice)}
                </span>
              </div>

              <div className="grid gap-3 rounded-xl border bg-muted/30 p-4 text-sm sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <UserRound className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Customer</p>
                    <p className="truncate font-medium">{selected.customerName}</p>
                    <p className="truncate text-xs text-muted-foreground">{selected.customerEmail}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Wrench className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Technician</p>
                    <p className="truncate font-medium">{selected.technicianName}</p>
                    <p className="truncate text-xs text-muted-foreground">{selected.technicianEmail}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Customer phone</p>
                    <p className="font-medium">{selected.customerPhone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Preferred date</p>
                    <p className="font-medium">{formatDate(selected.preferredDate)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 sm:col-span-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Service address</p>
                    <p className="font-medium">{selected.address}</p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Problem description
                </p>
                <p className="mt-1.5 rounded-xl bg-muted/50 p-3 text-sm leading-relaxed text-muted-foreground">
                  {selected.problemDescription}
                </p>
              </div>

              {selected.paymentStatus === "paid" && selected.transactionId && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm dark:border-emerald-500/20 dark:bg-emerald-500/10">
                  <span className="text-muted-foreground">Stripe transaction</span>
                  <span className="font-mono text-xs">{selected.transactionId}</span>
                  {selected.paidAt && (
                    <span className="w-full text-xs text-muted-foreground">
                      Paid on {formatDateTime(selected.paidAt)}
                    </span>
                  )}
                </div>
              )}

              <BookingTimeline booking={selected} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

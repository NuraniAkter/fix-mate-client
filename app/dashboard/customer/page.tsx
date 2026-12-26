"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, ClipboardList, Hourglass, Plus, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DonutChart, type ChartDatum } from "@/components/dashboard/donut-chart";
import { EmptyState } from "@/components/shared/empty-state";
import { StatsCard } from "@/components/shared/stats-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { CHART_COLORS, STATUS_LABELS, formatDate, formatUSD } from "@/lib/constants";
import type { Booking } from "@/lib/types";

const ACTIVE = ["requested", "accepted", "in-progress"];

export default function CustomerOverviewPage() {
  const { data: session } = useSession();
  const userName = session?.user?.name?.split(" ")[0];
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    api<Booking[]>("/api/bookings/my")
      .then((data) => {
        if (active) setBookings(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const total = bookings.length;
  const activeJobs = bookings.filter((b) => ACTIVE.includes(b.status)).length;
  const completed = bookings.filter((b) => b.status === "completed").length;
  const amountDue = bookings
    .filter((b) => b.status === "completed" && b.paymentStatus === "unpaid")
    .reduce((sum, b) => sum + (Number(b.finalAmount) || 0), 0);

  const chartData: ChartDatum[] = (["requested", "accepted", "in-progress", "completed", "rejected", "cancelled"] as const)
    .map((status) => ({
      name: STATUS_LABELS[status],
      value: bookings.filter((b) => b.status === status).length,
      color: CHART_COLORS[status],
    }));

  const recent = bookings.slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Welcome back{userName ? `, ${userName}` : ""} 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here is a quick look at your repair requests and payments.
          </p>
        </div>
        <Button className="h-10 rounded-xl" render={<Link href="/services" />} nativeButton={false}>
          <Plus className="size-4" /> Request a repair
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-32 rounded-2xl" />)
        ) : (
          <>
            <StatsCard label="Total Requests" value={total} icon={ClipboardList} tone="primary" hint="All repair requests you have sent" />
            <StatsCard label="Active Jobs" value={activeJobs} icon={Hourglass} tone="amber" hint="Requested, accepted or in progress" />
            <StatsCard label="Completed Jobs" value={completed} icon={CheckCircle2} tone="emerald" hint="Jobs finished by technicians" />
            <StatsCard label="Amount Due" value={formatUSD(amountDue)} icon={Wallet} tone="rose" hint="Completed jobs waiting for payment" />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border bg-card p-6 shadow-sm lg:col-span-2">
          <h2 className="font-semibold">Bookings by status</h2>
          <p className="mt-1 text-xs text-muted-foreground">Every request you have sent, by current stage</p>
          <div className="mt-6">
            {loading ? <Skeleton className="h-56 w-full rounded-xl" /> : <DonutChart data={chartData} centerLabel="Requests" />}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-6 shadow-sm lg:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Recent requests</h2>
              <p className="mt-1 text-xs text-muted-foreground">Your latest repair activity</p>
            </div>
            <Button variant="outline" size="sm" className="rounded-full" render={<Link href="/dashboard/customer/bookings" />} nativeButton={false}>
              View all
            </Button>
          </div>

          <div className="mt-4">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : recent.length ? (
              <ul className="divide-y">
                {recent.map((booking) => (
                  <li key={booking._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <img
                      src={booking.serviceImage}
                      alt={booking.serviceTitle}
                      className="size-12 shrink-0 rounded-xl border object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{booking.serviceTitle}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {booking.technicianName} · {formatDate(booking.preferredDate)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge status={booking.status} />
                      <span className="text-xs font-semibold">{formatUSD(booking.finalAmount ?? booking.basePrice)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={ClipboardList}
                title="No repair requests yet"
                description="Browse verified services and send your first repair request — you only pay after the job is completed."
                action={
                  <Button render={<Link href="/services" />} nativeButton={false}>
                    Browse Services
                  </Button>
                }
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

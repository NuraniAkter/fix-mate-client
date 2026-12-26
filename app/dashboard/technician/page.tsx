"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Inbox,
  Plus,
  Wallet,
  Wrench,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DonutChart, type ChartDatum } from "@/components/dashboard/donut-chart";
import { EmptyState } from "@/components/shared/empty-state";
import { StatsCard } from "@/components/shared/stats-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { CHART_COLORS, STATUS_LABELS, formatDate, formatUSD } from "@/lib/constants";
import type { Booking, Service } from "@/lib/types";

export default function TechnicianOverviewPage() {
  const { data: session } = useSession();
  const userName = session?.user?.name?.split(" ")[0];

  const [services, setServices] = React.useState<Service[]>([]);
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    Promise.all([
      api<Service[]>("/api/services/mine"),
      api<Booking[]>("/api/bookings/technician"),
    ])
      .then(([myServices, myBookings]) => {
        if (!active) return;
        setServices(myServices);
        setBookings(myBookings);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const approvedServices = services.filter((s) => s.approvalStatus === "approved").length;
  const pendingServices = services.filter((s) => s.approvalStatus === "pending").length;
  const newRequests = bookings.filter((b) => b.status === "requested");
  const activeJobs = bookings.filter((b) =>
    ["requested", "accepted", "in-progress"].includes(b.status)
  ).length;
  const completedJobs = bookings.filter((b) => b.status === "completed").length;
  const earned = bookings
    .filter((b) => b.status === "completed" && b.paymentStatus === "paid")
    .reduce((sum, b) => sum + (Number(b.finalAmount) || 0), 0);

  const chartData: ChartDatum[] = (
    ["requested", "accepted", "in-progress", "completed", "rejected", "cancelled"] as const
  ).map((status) => ({
    name: STATUS_LABELS[status],
    value: bookings.filter((b) => b.status === status).length,
    color: CHART_COLORS[status],
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Welcome back{userName ? `, ${userName}` : ""} 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here is what is happening with your services and incoming repair requests.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="h-10 rounded-xl" render={<Link href="/dashboard/technician/requests" />} nativeButton={false}>
            <Inbox className="size-4" /> View Requests
          </Button>
          <Button className="h-10 rounded-xl" render={<Link href="/dashboard/technician/add-service" />} nativeButton={false}>
            <Plus className="size-4" /> Add Service
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-2xl" />
          ))
        ) : (
          <>
            <StatsCard
              label="New Requests"
              value={newRequests.length}
              icon={Inbox}
              tone="blue"
              hint="Waiting for your response"
            />
            <StatsCard
              label="Active Jobs"
              value={activeJobs}
              icon={ClipboardList}
              tone="amber"
              hint="Requested, accepted or in progress"
            />
            <StatsCard
              label="Completed Jobs"
              value={completedJobs}
              icon={CheckCircle2}
              tone="emerald"
              hint={`${approvedServices} approved · ${pendingServices} pending services`}
            />
            <StatsCard
              label="Earned"
              value={formatUSD(earned)}
              icon={Wallet}
              tone="primary"
              hint="From paid, completed jobs"
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border bg-card p-6 shadow-sm lg:col-span-2">
          <h2 className="font-semibold">Requests by status</h2>
          <p className="mt-1 text-xs text-muted-foreground">All repair requests assigned to you</p>
          <div className="mt-6">
            {loading ? (
              <Skeleton className="h-56 w-full rounded-xl" />
            ) : (
              <DonutChart data={chartData} centerLabel="Requests" />
            )}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-6 shadow-sm lg:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Latest requests</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Newest customer repair requests assigned to you
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              render={<Link href="/dashboard/technician/requests" />}
              nativeButton={false}
            >
              Manage all
            </Button>
          </div>

          <div className="mt-4">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : bookings.length ? (
              <ul className="divide-y">
                {bookings.slice(0, 5).map((booking) => (
                  <li key={booking._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <img
                      src={booking.serviceImage}
                      alt={booking.serviceTitle}
                      className="size-12 shrink-0 rounded-xl border object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{booking.serviceTitle}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {booking.customerName} · {formatDate(booking.preferredDate)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge status={booking.status} />
                      <span className="text-xs font-semibold">
                        {formatUSD(booking.finalAmount ?? booking.basePrice)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={Wrench}
                title="No repair requests yet"
                description="Customers will find you through your approved services. Add more services to get discovered faster."
                action={
                  <Button render={<Link href="/dashboard/technician/add-service" />} nativeButton={false}>
                    <Plus className="size-4" /> Add a Service
                  </Button>
                }
              />
            )}
          </div>
        </div>
      </div>

      {!loading && services.length === 0 && bookings.length > 0 && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:flex-row sm:items-center">
          <p className="text-sm text-muted-foreground">
            You have not listed any services yet. Add one so customers can book you directly.
          </p>
          <Button className="h-9 rounded-xl" render={<Link href="/dashboard/technician/add-service" />} nativeButton={false}>
            Add a Service <ArrowRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

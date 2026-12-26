"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  ReceiptText,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DonutChart, type ChartDatum } from "@/components/dashboard/donut-chart";
import { SimpleBarChart, type BarDatum } from "@/components/dashboard/bar-chart";
import { EmptyState } from "@/components/shared/empty-state";
import { StatsCard } from "@/components/shared/stats-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { ApiError, api } from "@/lib/api";
import {
  CHART_COLORS,
  STATUS_LABELS,
  formatDate,
  formatUSD,
} from "@/lib/constants";
import type { AdminUser, Booking, Payment, Service } from "@/lib/types";

export default function AdminOverviewPage() {
  const [users, setUsers] = React.useState<AdminUser[]>([]);
  const [services, setServices] = React.useState<Service[]>([]);
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const [payments, setPayments] = React.useState<Payment[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      api<AdminUser[]>("/api/admin/users"),
      api<Service[]>("/api/admin/services"),
      api<Booking[]>("/api/admin/bookings"),
      api<Payment[]>("/api/admin/payments"),
    ])
      .then(([usersData, servicesData, bookingsData, paymentsData]) => {
        setUsers(usersData);
        setServices(servicesData);
        setBookings(bookingsData);
        setPayments(paymentsData);
      })
      .catch((err: Error) =>
        setError(err instanceof ApiError ? err.message : "Could not load admin data")
      )
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const roleCounts = React.useMemo(() => {
    const map = { customer: 0, technician: 0, admin: 0 };
    for (const user of users) map[user.role] = (map[user.role] ?? 0) + 1;
    return map;
  }, [users]);

  const pendingServices = services.filter((s) => s.approvalStatus === "pending");
  const approvedServices = services.filter((s) => s.approvalStatus === "approved");
  const activeBookings = bookings.filter((b) =>
    ["requested", "accepted", "in-progress"].includes(b.status)
  );
  const completedBookings = bookings.filter((b) => b.status === "completed");
  const revenue = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const bookingChart: ChartDatum[] = (
    ["requested", "accepted", "in-progress", "completed", "rejected", "cancelled"] as const
  ).map((status) => ({
    name: STATUS_LABELS[status],
    value: bookings.filter((b) => b.status === status).length,
    color: CHART_COLORS[status],
  }));

  const revenueByCategory: BarDatum[] = React.useMemo(() => {
    const categoryByBooking = new Map(bookings.map((b) => [b._id, b.category]));
    const totals = new Map<string, number>();
    for (const payment of payments) {
      const category = categoryByBooking.get(payment.bookingId) ?? "Other";
      totals.set(category, (totals.get(category) ?? 0) + (Number(payment.amount) || 0));
    }
    return Array.from(totals.entries())
      .map(([name, value]) => ({ name, value, color: "#0f9b8e" }))
      .sort((a, b) => b.value - a.value);
  }, [bookings, payments]);

  if (error) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="Could not load the admin dashboard"
        description={error}
        action={<Button onClick={load}>Try again</Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Admin Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor users, moderate services, follow every booking and track platform revenue.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-2xl" />
          ))
        ) : (
          <>
            <StatsCard
              label="Total Users"
              value={users.length}
              icon={Users}
              tone="blue"
              hint={`${roleCounts.customer} customers · ${roleCounts.technician} technicians · ${roleCounts.admin} admins`}
            />
            <StatsCard
              label="Pending Services"
              value={pendingServices.length}
              icon={ShieldCheck}
              tone="amber"
              hint={`${approvedServices.length} approved of ${services.length} total`}
            />
            <StatsCard
              label="Total Bookings"
              value={bookings.length}
              icon={ClipboardList}
              tone="indigo"
              hint={`${activeBookings.length} active · ${completedBookings.length} completed`}
            />
            <StatsCard
              label="Platform Revenue"
              value={formatUSD(revenue)}
              icon={Wallet}
              tone="emerald"
              hint={`${payments.length} paid ${payments.length === 1 ? "transaction" : "transactions"}`}
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Bookings by status</h2>
              <p className="mt-1 text-xs text-muted-foreground">Every booking across the platform</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              render={<Link href="/dashboard/admin/bookings" />}
              nativeButton={false}
            >
              All bookings
            </Button>
          </div>
          <div className="mt-6">
            {loading ? (
              <Skeleton className="h-56 w-full rounded-xl" />
            ) : (
              <DonutChart data={bookingChart} centerLabel="Bookings" />
            )}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Revenue by category</h2>
              <p className="mt-1 text-xs text-muted-foreground">Paid transactions grouped by service category</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              render={<Link href="/dashboard/admin/transactions" />}
              nativeButton={false}
            >
              Transactions
            </Button>
          </div>
          <div className="mt-6">
            {loading ? (
              <Skeleton className="h-64 w-full rounded-xl" />
            ) : (
              <SimpleBarChart data={revenueByCategory} valueFormatter={(value) => formatUSD(value)} />
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Services waiting for approval</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                New and edited services stay hidden until you review them
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              render={<Link href="/dashboard/admin/services" />}
              nativeButton={false}
            >
              Review all
            </Button>
          </div>

          <div className="mt-4">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : pendingServices.length ? (
              <ul className="divide-y">
                {pendingServices.slice(0, 5).map((service) => (
                  <li key={service._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <img
                      src={service.image}
                      alt={service.title}
                      className="size-12 shrink-0 rounded-xl border object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{service.title}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {service.technicianName} · {formatUSD(service.basePrice)}
                      </p>
                    </div>
                    <StatusBadge status={service.approvalStatus} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-10 text-center">
                <CheckCircle2 className="size-8 text-emerald-500" />
                <p className="text-sm font-medium">All caught up</p>
                <p className="text-xs text-muted-foreground">No services are waiting for approval.</p>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Recent transactions</h2>
              <p className="mt-1 text-xs text-muted-foreground">Latest customer payments collected via Stripe</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              render={<Link href="/dashboard/admin/transactions" />}
              nativeButton={false}
            >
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
            ) : payments.length ? (
              <ul className="divide-y">
                {payments.slice(0, 5).map((payment) => (
                  <li key={payment._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                      <ReceiptText className="size-4.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{payment.serviceTitle}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {payment.customerName} · {formatDate(payment.paidAt)}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      {formatUSD(payment.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={ReceiptText}
                title="No transactions yet"
                description="Payments appear here as soon as customers pay for completed repairs."
              />
            )}
          </div>

          <Link
            href="/dashboard/admin/users"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            Manage users and roles <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

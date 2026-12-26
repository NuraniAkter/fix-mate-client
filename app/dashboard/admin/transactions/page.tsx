"use client";

import * as React from "react";
import { CreditCard, ReceiptText, Search, TrendingUp, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { StatsCard } from "@/components/shared/stats-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { api } from "@/lib/api";
import { formatDateTime, formatUSD } from "@/lib/constants";
import type { Payment } from "@/lib/types";

export default function AdminTransactionsPage() {
  const [payments, setPayments] = React.useState<Payment[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");

  const load = React.useCallback(() => {
    setLoading(true);
    setLoadError(null);
    api<Payment[]>("/api/admin/payments")
      .then(setPayments)
      .catch((err: Error) => setLoadError(err.message || "Could not load transactions"))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const totalRevenue = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const average = payments.length ? totalRevenue / payments.length : 0;
  const uniqueCustomers = new Set(payments.map((p) => p.customerEmail)).size;

  const visible = React.useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return payments;
    return payments.filter(
      (payment) =>
        payment.serviceTitle.toLowerCase().includes(term) ||
        payment.customerName.toLowerCase().includes(term) ||
        payment.customerEmail.toLowerCase().includes(term) ||
        payment.transactionId.toLowerCase().includes(term) ||
        payment.stripeSessionId.toLowerCase().includes(term)
    );
  }, [payments, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Transactions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every Stripe payment collected on FixMate. Each checkout session is recorded exactly once.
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
              label="Total Revenue"
              value={formatUSD(totalRevenue)}
              icon={CreditCard}
              tone="emerald"
              hint="All paid transactions"
            />
            <StatsCard
              label="Transactions"
              value={payments.length}
              icon={ReceiptText}
              tone="primary"
              hint="Completed Stripe checkouts"
            />
            <StatsCard
              label="Average Payment"
              value={formatUSD(average)}
              icon={TrendingUp}
              tone="indigo"
              hint="Per paid repair job"
            />
            <StatsCard
              label="Paying Customers"
              value={uniqueCustomers}
              icon={Users}
              tone="amber"
              hint="Unique customers who paid"
            />
          </>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search service, customer or transaction ID…"
          aria-label="Search transactions"
          className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : loadError ? (
        <EmptyState
          icon={ReceiptText}
          title="Could not load transactions"
          description={loadError}
          action={<Button onClick={load}>Try again</Button>}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title={payments.length ? "No transactions match your search" : "No transactions yet"}
          description={
            payments.length
              ? "Try a different service name, customer or transaction reference."
              : "When customers pay for completed repairs through Stripe, each payment will be listed here."
          }
          action={
            payments.length ? (
              <Button variant="outline" onClick={() => setSearch("")}>
                Clear search
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border bg-card shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
                  <tr>
                    <th className="px-5 py-3 font-medium">Service</th>
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-5 py-3 font-medium">Technician</th>
                    <th className="px-5 py-3 font-medium">Transaction ID</th>
                    <th className="px-5 py-3 font-medium">Paid on</th>
                    <th className="px-5 py-3 text-right font-medium">Amount</th>
                    <th className="px-5 py-3 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {visible.map((payment) => (
                    <tr key={payment._id} className="hover:bg-muted/30">
                      <td className="max-w-52 px-5 py-3.5">
                        <p className="truncate font-medium">{payment.serviceTitle}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium">{payment.customerName}</p>
                        <p className="text-xs text-muted-foreground">{payment.customerEmail}</p>
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground">{payment.technicianName}</td>
                      <td className="max-w-44 truncate px-5 py-3.5 font-mono text-xs text-muted-foreground">
                        {payment.transactionId}
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground">
                        {formatDateTime(payment.paidAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold">
                        {formatUSD(payment.amount)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <StatusBadge status={payment.paymentStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t bg-muted/30 px-5 py-3 text-xs text-muted-foreground">
              Showing {visible.length} of {payments.length} transactions
            </div>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {visible.map((payment) => (
              <div key={payment._id} className="rounded-2xl border bg-card p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{payment.serviceTitle}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {payment.customerName} · {payment.technicianName}
                    </p>
                  </div>
                  <StatusBadge status={payment.paymentStatus} />
                </div>
                <p className="mt-2.5 font-mono text-xs break-all text-muted-foreground">
                  {payment.transactionId}
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(payment.paidAt)}
                  </span>
                  <span className="text-lg font-bold text-primary">{formatUSD(payment.amount)}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

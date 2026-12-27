"use client";

import * as React from "react";
import Link from "next/link";
import { CreditCard, FileText, Printer, ReceiptText } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { StatsCard } from "@/components/shared/stats-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Logo } from "@/components/site/logo";
import { api } from "@/lib/api";
import { formatDateTime, formatUSD } from "@/lib/constants";
import type { Payment } from "@/lib/types";

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = React.useState<Payment[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState<Payment | null>(null);

  const load = React.useCallback(() => {
    setLoading(true);
    setLoadError(null);
    api<Payment[]>("/api/payments/my")
      .then(setPayments)
      .catch((err: Error) => setLoadError(err.message || "Could not load your payments"))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const totalPaid = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const lastPayment = payments[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Payment History</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every completed repair you have paid for through Stripe, with a printable invoice.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {loading ? (
          <>
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </>
        ) : (
          <>
            <StatsCard
              label="Total Paid"
              value={formatUSD(totalPaid)}
              icon={CreditCard}
              tone="emerald"
              hint="Across all completed repairs"
            />
            <StatsCard
              label="Payments Made"
              value={payments.length}
              icon={ReceiptText}
              tone="primary"
              hint={lastPayment ? `Last payment on ${formatDateTime(lastPayment.paidAt)}` : "No payments yet"}
            />
          </>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-20 w-full rounded-2xl" />
          ))}
        </div>
      ) : loadError ? (
        <EmptyState
          icon={ReceiptText}
          title="Could not load your payments"
          description={loadError}
          action={<Button onClick={load}>Try again</Button>}
        />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No payments yet"
          description="Once a technician completes your repair, you can pay for it from My Bookings. Completed payments will appear here with a receipt."
          action={
            <Button render={<Link href="/dashboard/customer/bookings" />} nativeButton={false}>
              Go to My Bookings
            </Button>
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
                    <th className="px-5 py-3 font-medium">Technician</th>
                    <th className="px-5 py-3 font-medium">Transaction ID</th>
                    <th className="px-5 py-3 font-medium">Paid on</th>
                    <th className="px-5 py-3 text-right font-medium">Amount</th>
                    <th className="px-5 py-3 text-right font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {payments.map((payment) => (
                    <tr key={payment._id} className="hover:bg-muted/30">
                      <td className="px-5 py-3.5 font-medium">{payment.serviceTitle}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{payment.technicianName}</td>
                      <td className="max-w-40 truncate px-5 py-3.5 font-mono text-xs text-muted-foreground">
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
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 rounded-full px-3"
                          onClick={() => setSelected(payment)}
                        >
                          <FileText className="size-3.5" /> Invoice
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {payments.map((payment) => (
              <div key={payment._id} className="rounded-2xl border bg-card p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{payment.serviceTitle}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {payment.technicianName} · {formatDateTime(payment.paidAt)}
                    </p>
                  </div>
                  <StatusBadge status={payment.paymentStatus} />
                </div>
                <p className="mt-2 truncate font-mono text-xs text-muted-foreground">
                  {payment.transactionId}
                </p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="text-xl font-bold text-primary">{formatUSD(payment.amount)}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-full px-3"
                    onClick={() => setSelected(payment)}
                  >
                    <FileText className="size-3.5" /> Invoice
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Printable Invoice Dialog */}
      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
          {selected && (
            <>
              <div id="fm-printable-invoice" className="space-y-5">
                <DialogHeader className="text-left">
                  <div className="flex items-start justify-between gap-4 border-b pb-4">
                    <div>
                      <Logo />
                      <DialogTitle className="mt-3 text-lg">Payment Invoice</DialogTitle>
                      <DialogDescription className="text-xs">
                        Official receipt for your completed FixMate repair.
                      </DialogDescription>
                    </div>
                    <StatusBadge status={selected.paymentStatus} className="mt-1" />
                  </div>
                </DialogHeader>

                <div className="grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Billed to
                    </p>
                    <p className="mt-1 font-semibold">{selected.customerName}</p>
                    <p className="text-xs text-muted-foreground">{selected.customerEmail}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Serviced by
                    </p>
                    <p className="mt-1 font-semibold">{selected.technicianName}</p>
                    <p className="text-xs text-muted-foreground">{selected.technicianEmail}</p>
                  </div>
                </div>

                <div className="rounded-xl border bg-muted/30 p-4 text-sm">
                  <div className="flex items-center justify-between gap-3 border-b pb-3">
                    <span className="text-muted-foreground">Service</span>
                    <span className="text-right font-semibold">{selected.serviceTitle}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-b py-3">
                    <span className="text-muted-foreground">Paid on</span>
                    <span className="text-right font-medium">{formatDateTime(selected.paidAt)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-b py-3">
                    <span className="text-muted-foreground">Transaction ID</span>
                    <span className="max-w-[60%] truncate font-mono text-xs">
                      {selected.transactionId}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-3">
                    <span className="font-semibold">Total Paid</span>
                    <span className="text-2xl font-bold text-primary">
                      {formatUSD(selected.amount)}{" "}
                      <span className="text-xs font-medium text-muted-foreground uppercase">
                        {selected.currency || "USD"}
                      </span>
                    </span>
                  </div>
                </div>

                <p className="text-center text-xs text-muted-foreground">
                  Thank you for trusting FixMate. For support, email hello@fixmate.com.
                </p>
              </div>

              <DialogFooter className="fm-no-print">
                <Button variant="outline" onClick={() => setSelected(null)}>
                  Close
                </Button>
                <Button onClick={() => window.print()}>
                  <Printer className="size-4" /> Print / Save PDF
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

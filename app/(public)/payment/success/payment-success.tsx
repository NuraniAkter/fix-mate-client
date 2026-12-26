"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  ReceiptText,
  ShieldAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatDateTime, formatUSD } from "@/lib/constants";
import type { PaymentVerifyResult } from "@/lib/types";

type VerifyState =
  | { kind: "verifying" }
  | { kind: "success"; payment: PaymentVerifyResult }
  | { kind: "error"; message: string; authRequired: boolean };

export default function PaymentSuccess() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") ?? "";
  const { data: session, isPending } = useSession();
  const [state, setState] = React.useState<VerifyState>({ kind: "verifying" });

  React.useEffect(() => {
    if (!sessionId) {
      setState({
        kind: "error",
        message: "Missing payment session reference. Start checkout again from My Bookings.",
        authRequired: false,
      });
      return;
    }
    if (isPending) return;
    if (!session?.user) {
      setState({
        kind: "error",
        message: "Please sign in with the customer account that made this payment to view the receipt.",
        authRequired: true,
      });
      return;
    }

    let active = true;
    api<PaymentVerifyResult>(
      `/api/payments/verify?session_id=${encodeURIComponent(sessionId)}`
    )
      .then((payment) => {
        if (active) setState({ kind: "success", payment });
      })
      .catch((err: Error) => {
        if (active) {
          setState({
            kind: "error",
            message: err.message || "We could not verify this payment. Please contact support.",
            authRequired: /sign in/i.test(err.message || ""),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [sessionId, session, isPending]);

  if (state.kind === "verifying") {
    return (
      <div className="fm-hero-bg grid min-h-[70vh] place-items-center px-4 py-16">
        <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-3xl border bg-card p-10 text-center shadow-xl shadow-primary/5">
          <Spinner className="size-8 text-primary" />
          <div>
            <h1 className="text-xl font-bold">Confirming your payment…</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Please wait while we verify the transaction with Stripe. Do not close this page.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (state.kind === "error") {
    const signInHref = `/sign-in?next=${encodeURIComponent(
      `/payment/success?session_id=${sessionId}`
    )}`;
    return (
      <div className="fm-hero-bg grid min-h-[70vh] place-items-center px-4 py-16">
        <div className="w-full max-w-lg rounded-3xl border bg-card p-8 text-center shadow-xl shadow-primary/5 sm:p-10">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            {state.authRequired ? <ShieldAlert className="size-8" /> : <AlertTriangle className="size-8" />}
          </span>
          <h1 className="mt-5 text-2xl font-bold">
            {state.authRequired ? "Sign in to view your receipt" : "Payment not verified yet"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{state.message}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            If money left your account, the payment will still be recorded automatically by Stripe.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            {state.authRequired ? (
              <Button className="h-10 rounded-full px-5" render={<Link href={signInHref} />} nativeButton={false}>
                Sign in to continue
              </Button>
            ) : (
              <Button className="h-10 rounded-full px-5" render={<Link href="/dashboard/customer/bookings" />} nativeButton={false}>
                Go to My Bookings
              </Button>
            )}
            <Button
              variant="outline"
              className="h-10 rounded-full px-5"
              render={<Link href="/services" />}
              nativeButton={false}
            >
              Browse Services
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const { payment } = state;

  return (
    <div className="fm-hero-bg">
      <div className="fm-wrap py-14 lg:py-20">
        <div className="mx-auto max-w-2xl">
          <div className="overflow-hidden rounded-3xl border bg-card shadow-xl shadow-primary/5">
            <div className="border-b bg-emerald-50/70 px-6 py-8 text-center dark:bg-emerald-500/10 sm:px-10">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                <CheckCircle2 className="size-9" />
              </span>
              <h1 className="mt-4 text-2xl font-bold sm:text-3xl">Payment successful!</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Thank you, {session?.user?.name?.split(" ")[0] ?? "there"}. Your payment has been
                confirmed and your receipt is ready.
              </p>
              <p className="mt-4 text-4xl font-bold text-primary">{formatUSD(payment.amount)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Paid with Stripe · {payment.currency?.toUpperCase() ?? "USD"}
              </p>
            </div>

            <div className="px-6 py-6 sm:px-10">
              <dl className="divide-y text-sm">
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="inline-flex items-center gap-2 text-muted-foreground">
                    <BadgeCheck className="size-4 text-primary" /> Service
                  </dt>
                  <dd className="text-right font-semibold">{payment.serviceTitle}</dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="inline-flex items-center gap-2 text-muted-foreground">
                    <CreditCard className="size-4 text-primary" /> Transaction ID
                  </dt>
                  <dd className="max-w-[60%] truncate text-right font-mono text-xs font-medium">
                    {payment.transactionId}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="inline-flex items-center gap-2 text-muted-foreground">
                    <ReceiptText className="size-4 text-primary" /> Stripe session
                  </dt>
                  <dd className="max-w-[60%] truncate text-right font-mono text-xs font-medium">
                    {payment.stripeSessionId}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="inline-flex items-center gap-2 text-muted-foreground">
                    <CalendarDays className="size-4 text-primary" /> Paid on
                  </dt>
                  <dd className="text-right font-medium">{formatDateTime(payment.paidAt)}</dd>
                </div>
              </dl>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Button
                  className="h-11 flex-1 rounded-xl"
                  render={<Link href="/dashboard/customer/payments" />}
                  nativeButton={false}
                >
                  View Payment History <ArrowRight className="size-4" />
                </Button>
                <Button
                  variant="outline"
                  className="h-11 flex-1 rounded-xl"
                  render={<Link href="/dashboard/customer/bookings" />}
                  nativeButton={false}
                >
                  Back to My Bookings
                </Button>
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            A Stripe receipt has been sent to your email address on file.
          </p>
        </div>
      </div>
    </div>
  );
}

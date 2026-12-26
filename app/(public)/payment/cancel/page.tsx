import Link from "next/link";
import { ArrowLeft, CreditCard, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Payment Cancelled",
  description: "Your FixMate checkout was cancelled — no money was taken.",
};

export default async function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<{ bookingId?: string | string[] }>;
}) {
  const params = await searchParams;
  const bookingId = Array.isArray(params.bookingId) ? params.bookingId[0] : params.bookingId;
  const bookingsHref = "/dashboard/customer/bookings";

  return (
    <div className="fm-hero-bg grid min-h-[70vh] place-items-center px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border bg-card p-8 text-center shadow-xl shadow-primary/5 sm:p-10">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          <CreditCard className="size-8" />
        </span>
        <h1 className="mt-5 text-2xl font-bold sm:text-3xl">Payment cancelled</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Checkout was cancelled before payment was completed — no money was taken.
          {bookingId
            ? " Your repair job stays marked as completed and unpaid, so you can pay whenever you are ready."
            : " You can pay for any completed, unpaid repair from My Bookings whenever you are ready."}
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button className="h-10 rounded-full px-5" render={<Link href={bookingsHref} />} nativeButton={false}>
            <RotateCcw className="size-4" /> Back to My Bookings
          </Button>
          <Button
            variant="outline"
            className="h-10 rounded-full px-5"
            render={<Link href="/" />}
            nativeButton={false}
          >
            <ArrowLeft className="size-4" /> Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}

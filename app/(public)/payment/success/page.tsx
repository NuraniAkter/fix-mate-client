import { Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";
import PaymentSuccess from "./payment-success";

export const metadata = {
  title: "Payment Successful",
  description: "Your FixMate repair payment has been confirmed.",
};

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="grid place-items-center py-24">
          <Spinner className="size-6 text-primary" />
        </div>
      }
    >
      <PaymentSuccess />
    </Suspense>
  );
}

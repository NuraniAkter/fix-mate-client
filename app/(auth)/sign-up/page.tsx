import { Suspense } from "react";
import SignUpForm from "./sign-up-form";
import { Spinner } from "@/components/ui/spinner";

export const metadata = {
  title: "Sign Up",
  description: "Create a FixMate customer or technician account.",
};

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="grid place-items-center py-20">
          <Spinner className="size-6 text-primary" />
        </div>
      }
    >
      <SignUpForm />
    </Suspense>
  );
}

import { Suspense } from "react";
import SignInForm from "./sign-in-form";
import { Spinner } from "@/components/ui/spinner";

export const metadata = {
  title: "Sign In",
  description: "Sign in to your FixMate account.",
};

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="grid place-items-center py-20">
          <Spinner className="size-6 text-primary" />
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}

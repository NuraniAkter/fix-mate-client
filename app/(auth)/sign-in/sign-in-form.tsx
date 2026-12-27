"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { toast } from "sonner";

import { GoogleAuthButton } from "@/components/site/google-auth-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { clearTokenCache } from "@/lib/api";
import { signIn, useSession } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/constants";
import type { Role } from "@/lib/types";

type Errors = { email?: string; password?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function redirectTarget(nextParam: string | null, role?: string | null) {
  if (nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")) return nextParam;
  return dashboardPath(role);
}

export default function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const { data: session, isPending } = useSession();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<Errors>({});
  const [loading, setLoading] = React.useState(false);

  // Already signed in? Go straight to the dashboard (or the requested next page).
  React.useEffect(() => {
    if (!isPending && session?.user) {
      const role = (session.user as { role?: Role }).role;
      router.replace(redirectTarget(nextParam, role));
    }
  }, [isPending, session, router, nextParam]);

  function validate() {
    const next: Errors = {};
    const cleanEmail = email.trim();
    if (!cleanEmail) next.email = "Email is required";
    else if (!EMAIL_RE.test(cleanEmail)) next.email = "Enter a valid email address";
    if (!password) next.password = "Password is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const { data, error } = await signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        const message =
          error.status === 401
            ? "Incorrect email or password"
            : error.message || "Could not sign you in. Please try again.";
        toast.error(message);
        return;
      }

      clearTokenCache();
      const role = (data?.user as { role?: Role } | undefined)?.role;
      toast.success(`Welcome back, ${data?.user?.name?.split(" ")[0] ?? "there"}!`);

      router.replace(redirectTarget(nextParam, role));
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-xl shadow-primary/5 sm:p-6">
      <div className="text-center">
        <h1 className="text-xl font-bold sm:text-2xl">Welcome back</h1>
        <p className="mt-1.5 text-xs text-muted-foreground sm:text-sm">
          Sign in to manage your repairs, bookings and payments.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="signin-email">Email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="signin-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="h-9 pl-9"
              value={email}
              aria-invalid={Boolean(errors.email)}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="signin-password">Password</Label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="signin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Your password"
              className="h-9 pr-10 pl-9"
              value={password}
              aria-invalid={Boolean(errors.password)}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((value) => !value)}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
        </div>

        <Button type="submit" className="h-9 w-full rounded-lg" disabled={loading}>
          {loading && <Spinner />}
          Sign In
        </Button>
      </form>

      <div className="my-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[11px] font-medium text-muted-foreground uppercase">or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleAuthButton
        callbackURL={
          nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
            ? nextParam
            : "/dashboard"
        }
        label="Sign in with Google"
        disabled={loading}
      />

      <p className="mt-4 text-center text-xs text-muted-foreground sm:text-sm">
        New to FixMate?{" "}
        <Link href="/sign-up" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

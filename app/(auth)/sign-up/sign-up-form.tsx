"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, LockKeyhole, Mail, UserRound, Wrench } from "lucide-react";
import { toast } from "sonner";

import { GoogleAuthButton } from "@/components/site/google-auth-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { clearTokenCache } from "@/lib/api";
import { signUp, useSession } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/constants";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

type Errors = { name?: string; email?: string; password?: string };
type SignupRole = "customer" | "technician";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLE_OPTIONS: { value: SignupRole; title: string; text: string; icon: typeof UserRound }[] = [
  { value: "customer", title: "Customer", text: "Book repairs and pay after completion", icon: UserRound },
  { value: "technician", title: "Technician", text: "List services and manage repair jobs", icon: Wrench },
];

const PASSWORD_RULES = [
  { key: "length", label: "At least 6 characters", test: (value: string) => value.length >= 6 },
  { key: "upper", label: "One uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { key: "lower", label: "One lowercase letter", test: (value: string) => /[a-z]/.test(value) },
];

export default function SignUpForm() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState<SignupRole>("customer");
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<Errors>({});
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(dashboardPath((session.user as { role?: Role }).role));
    }
  }, [isPending, session, router]);

  function validate() {
    const next: Errors = {};
    if (!name.trim()) next.name = "Full name is required";
    else if (name.trim().length < 2) next.name = "Name must be at least 2 characters";

    const cleanEmail = email.trim();
    if (!cleanEmail) next.email = "Email is required";
    else if (!EMAIL_RE.test(cleanEmail)) next.email = "Enter a valid email address";

    if (!password) next.password = "Password is required";
    else if (password.length < 6) next.password = "Password must be at least 6 characters";
    else if (!/[A-Z]/.test(password)) next.password = "Password needs at least one uppercase letter";
    else if (!/[a-z]/.test(password)) next.password = "Password needs at least one lowercase letter";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const { data, error } = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });

      if (error) {
        const message =
          error.status === 422 || /exist/i.test(error.message || "")
            ? "An account with this email already exists"
            : error.message || "Could not create your account. Please try again.";
        toast.error(message);
        return;
      }

      clearTokenCache();
      const savedRole = ((data?.user as { role?: Role } | undefined)?.role ?? role) as Role;
      toast.success("Account created — welcome to FixMate!");
      router.replace(dashboardPath(savedRole));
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
        <h1 className="text-xl font-bold sm:text-2xl">Create your FixMate account</h1>
        <p className="mt-1.5 text-xs text-muted-foreground sm:text-sm">
          Join as a customer to book repairs, or as a technician to offer your services.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="signup-name">Full Name</Label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="signup-name"
              autoComplete="name"
              placeholder="e.g. Nusrat Jahan"
              className="h-9 pl-9"
              value={name}
              aria-invalid={Boolean(errors.name)}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="signup-email">Email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="signup-email"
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
          <Label htmlFor="signup-password">Password</Label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a strong password"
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

          <ul className="mt-1.5 grid gap-1 sm:grid-cols-3">
            {PASSWORD_RULES.map((rule) => {
              const passed = rule.test(password);
              return (
                <li
                  key={rule.key}
                  className={cn(
                    "flex items-center gap-1.5 text-xs",
                    passed ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "grid size-3.5 place-items-center rounded-full border",
                      passed && "border-emerald-500 bg-emerald-500 text-white"
                    )}
                  >
                    {passed && <Check className="size-2.5" strokeWidth={3} />}
                  </span>
                  {rule.label}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="space-y-1.5">
          <Label>I want to join as</Label>
          <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Account role">
            {ROLE_OPTIONS.map((option) => {
              const selected = role === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setRole(option.value)}
                  className={cn(
                    "flex items-start gap-2.5 rounded-lg border p-2.5 text-left transition-all",
                    selected
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "hover:border-primary/40 hover:bg-muted/50"
                  )}
                >
                  <span
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-md",
                      selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    )}
                  >
                    <option.icon className="size-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{option.title}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{option.text}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <Button type="submit" className="h-9 w-full rounded-lg" disabled={loading}>
          {loading && <Spinner />}
          Create Account
        </Button>
      </form>

      <div className="my-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[11px] font-medium text-muted-foreground uppercase">or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleAuthButton
        callbackURL="/dashboard"
        label="Sign up with Google"
        disabled={loading}
      />
      <p className="mt-1.5 text-center text-[11px] text-muted-foreground">
        Google accounts join as a Customer by default.
      </p>

      <p className="mt-4 text-center text-xs text-muted-foreground sm:text-sm">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

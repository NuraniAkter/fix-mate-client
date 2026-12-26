"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  CreditCard,
  Home,
  Inbox,
  LayoutDashboard,
  Menu,
  Plus,
  ReceiptText,
  ShieldCheck,
  UserRound,
  Users,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";

import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useSession } from "@/lib/auth-client";
import { ROLE_LABELS, dashboardPath } from "@/lib/constants";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

type MenuItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

const MENUS: Record<Role, MenuItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: ClipboardList },
    { href: "/dashboard/customer/payments", label: "Payment History", icon: CreditCard },
    { href: "/dashboard/profile", label: "Update Profile", icon: UserRound },
  ],
  technician: [
    { href: "/dashboard/technician", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/technician/add-service", label: "Add a Service", icon: Plus },
    { href: "/dashboard/technician/my-services", label: "My Services", icon: Wrench },
    { href: "/dashboard/technician/requests", label: "Requests", icon: Inbox },
    { href: "/dashboard/profile", label: "Update Profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/services", label: "Service Approval", icon: ShieldCheck },
    { href: "/dashboard/admin/bookings", label: "All Bookings", icon: ClipboardList },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: ReceiptText },
    { href: "/dashboard/profile", label: "Update Profile", icon: UserRound },
  ],
};

const ROLE_BADGE_STYLES: Record<Role, string> = {
  customer: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  technician: "bg-primary/10 text-primary",
  admin: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
};

function requiredRole(pathname: string): Role | null {
  const match = pathname.match(/^\/dashboard\/(customer|technician|admin)(\/|$)/);
  return (match?.[1] as Role | undefined) ?? null;
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const user = session?.user as
    | { id: string; name: string; email: string; image?: string | null; role?: Role }
    | undefined;
  const role = user?.role as Role | undefined;
  const needed = requiredRole(pathname);
  const forbidden = Boolean(user && role && needed && role !== needed);

  React.useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (needed && role !== needed) {
      router.replace(dashboardPath(role));
    }
  }, [isPending, user, needed, role, pathname, router]);

  if (isPending || !user || !role || forbidden) {
    return (
      <div className="grid min-h-screen place-items-center bg-muted/30">
        <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
          <Spinner className="size-6 text-primary" />
          {isPending || !user ? "Checking your session…" : "Redirecting to your dashboard…"}
        </div>
      </div>
    );
  }

  const menu = MENUS[role];
  const activeItem =
    menu.find((item) => (item.exact ? pathname === item.href : pathname.startsWith(item.href))) ??
    menu[0];

  return (
    <div className="flex min-h-screen bg-muted/30">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r bg-card transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b px-5">
          <Logo />
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="size-5" />
          </Button>
        </div>

        <div className="mx-4 mt-4 flex items-center gap-3 rounded-xl bg-muted/70 p-3">
          {user.image ? (
            <img
              src={user.image}
              alt={user.name}
              className="size-10 rounded-full border object-cover"
            />
          ) : (
            <span className="grid size-10 place-items-center rounded-full bg-primary/10 font-semibold text-primary">
              {user.name?.charAt(0).toUpperCase() || "U"}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <Badge className={cn("mt-0.5 rounded-full text-[11px]", ROLE_BADGE_STYLES[role])}>
              {ROLE_LABELS[role]}
            </Badge>
          </div>
        </div>

        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Dashboard">
          <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {ROLE_LABELS[role]} menu
          </p>
          {menu.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className="size-4.5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t p-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Home className="size-4.5" /> Back to Home
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur-md sm:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Open sidebar"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="size-5" />
          </Button>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold sm:text-base">{activeItem.label}</p>
            <p className="hidden text-xs text-muted-foreground sm:block">
              {ROLE_LABELS[role]} dashboard
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
            >
              <Home className="size-4" /> Home
            </Link>
            <ThemeToggle />
            <Link
              href="/dashboard/profile"
              className="flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 transition-colors hover:bg-muted"
              title="Update profile"
            >
              {user.image ? (
                <img src={user.image} alt={user.name} className="size-8 rounded-full object-cover" />
              ) : (
                <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </span>
              )}
              <span className="hidden max-w-28 truncate text-sm font-medium sm:inline">
                {user.name}
              </span>
              <Badge className={cn("hidden rounded-full text-[11px] md:inline-flex", ROLE_BADGE_STYLES[role])}>
                {ROLE_LABELS[role]}
              </Badge>
            </Link>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

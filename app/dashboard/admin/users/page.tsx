"use client";

import * as React from "react";
import { Search, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { ROLE_LABELS, formatDate } from "@/lib/constants";
import type { AdminUser, Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const ROLES: Role[] = ["customer", "technician", "admin"];

const ROLE_STYLES: Record<Role, string> = {
  customer: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  technician: "bg-primary/10 text-primary",
  admin: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
};

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const myId = session?.user?.id;

  const [users, setUsers] = React.useState<AdminUser[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<"all" | Role>("all");

  const [pendingChange, setPendingChange] = React.useState<{ user: AdminUser; role: Role } | null>(null);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(() => {
    setLoading(true);
    setLoadError(null);
    api<AdminUser[]>("/api/admin/users")
      .then(setUsers)
      .catch((err: Error) => setLoadError(err.message || "Could not load users"))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const visible = React.useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter((user) => {
      if (roleFilter !== "all" && user.role !== roleFilter) return false;
      if (!term) return true;
      return (
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        (user.phone ?? "").toLowerCase().includes(term) ||
        (user.area ?? "").toLowerCase().includes(term)
      );
    });
  }, [users, search, roleFilter]);

  async function confirmRoleChange() {
    if (!pendingChange) return;
    const { user, role } = pendingChange;
    setSaving(true);
    try {
      const updated = await api<AdminUser>(`/api/admin/users/${user._id}/role`, {
        method: "PATCH",
        body: { role },
      });
      setUsers((prev) =>
        prev.map((item) =>
          item._id === user._id ? { ...item, ...updated, _id: String(updated._id ?? item._id) } : item
        )
      );
      toast.success(`${user.name} is now ${ROLE_LABELS[role].toLowerCase()}`);
      setPendingChange(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the role");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Manage Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View every FixMate account and change roles. Role updates take effect the next time the
          user loads a dashboard.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, email, phone or area…"
            aria-label="Search users"
            className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(["all", ...ROLES] as const).map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                roleFilter === role
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              {role === "all" ? "All roles" : ROLE_LABELS[role]}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-2xl" />
          ))}
        </div>
      ) : loadError ? (
        <EmptyState
          icon={Users}
          title="Could not load users"
          description={loadError}
          action={<Button onClick={load}>Try again</Button>}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users match your filters"
          description="Try a different search term or role filter."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setRoleFilter("all");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-5 py-3 font-medium">User</th>
                  <th className="hidden px-5 py-3 font-medium lg:table-cell">Contact & area</th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">Joined</th>
                  <th className="px-5 py-3 font-medium">Current role</th>
                  <th className="px-5 py-3 text-right font-medium">Change role</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {visible.map((user) => {
                  const isSelf = String(user._id) === String(myId);
                  return (
                    <tr key={user._id} className="align-middle hover:bg-muted/30">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {user.image ? (
                            <img
                              src={user.image}
                              alt={user.name}
                              className="size-10 shrink-0 rounded-full border object-cover"
                            />
                          ) : (
                            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                              {user.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 font-semibold">
                              <span className="truncate">{user.name}</span>
                              {isSelf && (
                                <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-5 py-3.5 lg:table-cell">
                        <p className="text-sm">{user.phone || "—"}</p>
                        <p className="text-xs text-muted-foreground">{user.area || "No area set"}</p>
                      </td>
                      <td className="hidden px-5 py-3.5 text-muted-foreground md:table-cell">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge
                          variant="secondary"
                          className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", ROLE_STYLES[user.role])}
                        >
                          {ROLE_LABELS[user.role]}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <select
                          value={user.role}
                          disabled={isSelf || saving}
                          aria-label={`Change role for ${user.name}`}
                          title={isSelf ? "You cannot change your own role" : "Change role"}
                          onChange={(event) => {
                            const nextRole = event.target.value as Role;
                            if (nextRole !== user.role) setPendingChange({ user, role: nextRole });
                          }}
                          className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {ROLES.map((role) => (
                            <option key={role} value={role}>
                              {ROLE_LABELS[role]}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t bg-muted/30 px-5 py-3 text-xs text-muted-foreground">
            Showing {visible.length} of {users.length} users
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingChange)}
        onOpenChange={(open) => {
          if (!open && !saving) setPendingChange(null);
        }}
        title={
          pendingChange?.role === "admin"
            ? "Grant admin access?"
            : "Change this user's role?"
        }
        description={
          pendingChange
            ? pendingChange.role === "admin"
              ? `${pendingChange.user.name} will get full admin access: managing users, approving services, viewing all bookings and transactions.`
              : `${pendingChange.user.name} will be changed from ${ROLE_LABELS[pendingChange.user.role]} to ${ROLE_LABELS[pendingChange.role]}. Their dashboard access updates immediately.`
            : ""
        }
        confirmLabel={pendingChange ? `Make ${ROLE_LABELS[pendingChange.role]}` : "Confirm"}
        destructive={pendingChange?.role === "admin"}
        loading={saving}
        onConfirm={confirmRoleChange}
      />

      {saving && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-background/40 backdrop-blur-[1px]">
          <Spinner className="size-6 text-primary" />
        </div>
      )}

      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />
        Admin accounts cannot be created from sign up. Promote an existing trusted user here if you
        need another administrator.
      </p>
    </div>
  );
}

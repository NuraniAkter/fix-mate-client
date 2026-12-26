"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Wrench,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { api } from "@/lib/api";
import { formatDate, formatUSD } from "@/lib/constants";
import type { Service } from "@/lib/types";
import { cn } from "@/lib/utils";

const TABS = ["all", "pending", "approved", "rejected"] as const;
type Tab = (typeof TABS)[number];

const TAB_LABELS: Record<Tab, string> = {
  all: "All",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

type PendingAction = { service: Service; approvalStatus: "approved" | "rejected" };

export default function AdminServicesPage() {
  const [services, setServices] = React.useState<Service[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [tab, setTab] = React.useState<Tab>("pending");
  const [action, setAction] = React.useState<PendingAction | null>(null);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(() => {
    setLoading(true);
    setLoadError(null);
    api<Service[]>("/api/admin/services")
      .then(setServices)
      .catch((err: Error) => setLoadError(err.message || "Could not load services"))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const counts = React.useMemo(() => {
    const map: Record<Tab, number> = {
      all: services.length,
      pending: 0,
      approved: 0,
      rejected: 0,
    };
    for (const service of services) map[service.approvalStatus] += 1;
    return map;
  }, [services]);

  const visible = React.useMemo(
    () => (tab === "all" ? services : services.filter((s) => s.approvalStatus === tab)),
    [services, tab]
  );

  async function confirmAction() {
    if (!action) return;
    setSaving(true);
    try {
      const updated = await api<Service>(`/api/admin/services/${action.service._id}/approval`, {
        method: "PATCH",
        body: { approvalStatus: action.approvalStatus },
      });
      setServices((prev) =>
        prev.map((service) =>
          service._id === action.service._id ? { ...service, ...updated } : service
        )
      );
      toast.success(
        action.approvalStatus === "approved"
          ? `“${action.service.title}” is now live`
          : `“${action.service.title}” was rejected`
      );
      setAction(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update approval status");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Service Approval</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Approve technician listings so they appear publicly, or reject services that should not
          be offered.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter services by approval status">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            onClick={() => setTab(item)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm",
              tab === item
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
            )}
          >
            {TAB_LABELS[item]}
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                tab === item ? "bg-primary-foreground/20" : "bg-muted"
              )}
            >
              {counts[item]}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-48 w-full rounded-2xl" />
          ))}
        </div>
      ) : loadError ? (
        <EmptyState
          icon={ShieldCheck}
          title="Could not load services"
          description={loadError}
          action={<Button onClick={load}>Try again</Button>}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title={
            tab === "pending"
              ? "No services waiting for approval"
              : `No ${TAB_LABELS[tab].toLowerCase()} services`
          }
          description={
            tab === "pending"
              ? "New or edited technician services will appear here for review before going live."
              : "Try a different tab to see other services."
          }
          action={
            tab !== "all" ? (
              <Button variant="outline" onClick={() => setTab("all")}>
                Show all services
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {visible.map((service) => (
            <article
              key={service._id}
              className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm sm:flex-row sm:p-5"
            >
              <img
                src={service.image}
                alt={service.title}
                className="h-40 w-full shrink-0 rounded-xl border object-cover sm:h-36 sm:w-52"
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold">{service.title}</h2>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      by <span className="font-medium text-foreground">{service.technicianName}</span>
                      {" · "}
                      <span className="text-primary">{service.category}</span>
                    </p>
                  </div>
                  <StatusBadge status={service.approvalStatus} />
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                  <span className="font-bold text-primary">{formatUSD(service.basePrice)}</span>
                  <span className="inline-flex items-center gap-1">
                    <Wrench className="size-3.5" /> {service.serviceMode}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" /> {service.serviceArea}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" /> {service.estimatedDuration}
                  </span>
                  <span>Submitted {formatDate(service.createdAt)}</span>
                </div>

                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {service.approvalStatus !== "approved" && (
                    <Button
                      className="h-9 rounded-xl"
                      onClick={() => setAction({ service, approvalStatus: "approved" })}
                    >
                      <CheckCircle2 className="size-4" /> Approve
                    </Button>
                  )}
                  {service.approvalStatus !== "rejected" && (
                    <Button
                      variant="destructive"
                      className="h-9 rounded-xl"
                      onClick={() => setAction({ service, approvalStatus: "rejected" })}
                    >
                      <XCircle className="size-4" /> Reject
                    </Button>
                  )}
                  {service.approvalStatus === "approved" && service.isAvailable && (
                    <Button
                      variant="outline"
                      className="h-9 rounded-xl"
                      render={<Link href={`/services/${service._id}`} />}
                      nativeButton={false}
                    >
                      View live page
                    </Button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(action)}
        onOpenChange={(open) => {
          if (!open && !saving) setAction(null);
        }}
        title={
          action?.approvalStatus === "approved" ? "Approve this service?" : "Reject this service?"
        }
        description={
          action
            ? action.approvalStatus === "approved"
              ? `“${action.service.title}” by ${action.service.technicianName} will immediately appear on the public services page for customers to book.`
              : `“${action.service.title}” by ${action.service.technicianName} will be hidden from customers. The technician can edit and resubmit it later.`
            : ""
        }
        confirmLabel={action?.approvalStatus === "approved" ? "Approve service" : "Reject service"}
        destructive={action?.approvalStatus === "rejected"}
        loading={saving}
        onConfirm={confirmAction}
      />
    </div>
  );
}

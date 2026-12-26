"use client";

import * as React from "react";
import Link from "next/link";
import {
  Clock,
  Eye,
  EyeOff,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import {
  ServiceFormFields,
  serviceToForm,
  toServicePayload,
  validateServiceForm,
  type ServiceFormErrors,
  type ServiceFormValues,
} from "@/components/dashboard/service-form";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatUSD } from "@/lib/constants";
import type { Service } from "@/lib/types";

export default function TechnicianMyServicesPage() {
  const { data: session } = useSession();
  const [services, setServices] = React.useState<Service[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  const [editing, setEditing] = React.useState<Service | null>(null);
  const [editValues, setEditValues] = React.useState<ServiceFormValues | null>(null);
  const [editErrors, setEditErrors] = React.useState<ServiceFormErrors>({});
  const [savingEdit, setSavingEdit] = React.useState(false);

  const [deleteTarget, setDeleteTarget] = React.useState<Service | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);

  const load = React.useCallback(() => {
    setLoading(true);
    setLoadError(null);
    api<Service[]>("/api/services/mine")
      .then(setServices)
      .catch((err: Error) => setLoadError(err.message || "Could not load your services"))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  function openEdit(service: Service) {
    setEditing(service);
    setEditValues(serviceToForm(service));
    setEditErrors({});
  }

  function handleEditChange(patch: Partial<ServiceFormValues>) {
    setEditValues((prev) => (prev ? { ...prev, ...patch } : prev));
    setEditErrors((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(patch) as (keyof ServiceFormValues)[]) delete next[key];
      return next;
    });
  }

  async function saveEdit(event: React.FormEvent) {
    event.preventDefault();
    if (!editing || !editValues) return;
    const nextErrors = validateServiceForm(editValues);
    setEditErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    setSavingEdit(true);
    try {
      const updated = await api<Service>(`/api/services/${editing._id}`, {
        method: "PATCH",
        body: toServicePayload(editValues),
      });
      setServices((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
      toast.success("Service updated — it was sent back to admin for approval");
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the service");
    } finally {
      setSavingEdit(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api<{ message: string }>(`/api/services/${deleteTarget._id}`, { method: "DELETE" });
      setServices((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      toast.success("Service deleted");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete the service");
    } finally {
      setDeleting(false);
    }
  }

  async function toggleAvailability(service: Service, isAvailable: boolean) {
    setTogglingId(service._id);
    try {
      const updated = await api<Service>(`/api/services/${service._id}/availability`, {
        method: "PATCH",
        body: { isAvailable },
      });
      setServices((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
      toast.success(isAvailable ? "Service is now available for booking" : "Service hidden from new bookings");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update availability");
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">My Services</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your repair listings. New and edited services need admin approval before they go
            live.
          </p>
        </div>
        <Button className="h-10 rounded-xl" render={<Link href="/dashboard/technician/add-service" />} nativeButton={false}>
          <Plus className="size-4" /> Add a Service
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-56 w-full rounded-2xl" />
          ))}
        </div>
      ) : loadError ? (
        <EmptyState
          icon={Wrench}
          title="Could not load your services"
          description={loadError}
          action={<Button onClick={load}>Try again</Button>}
        />
      ) : services.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="You have not listed any services yet"
          description="Create your first repair service with a clear description, starting price and photo. Once approved, customers can start booking you."
          action={
            <Button render={<Link href="/dashboard/technician/add-service" />} nativeButton={false}>
              <Plus className="size-4" /> Add your first service
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {services.map((service) => {
            const isPublic = service.approvalStatus === "approved" && service.isAvailable;
            return (
              <article key={service._id} className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
                <div className="flex gap-4 p-4 sm:p-5">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="size-24 shrink-0 rounded-xl border object-cover sm:size-28"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={service.approvalStatus} />
                      <StatusBadge status={service.isAvailable ? "approved" : "cancelled"} />
                      {!service.isAvailable && (
                        <span className="text-[11px] font-medium text-muted-foreground">Unavailable</span>
                      )}
                    </div>
                    <h2 className="mt-2 line-clamp-1 font-semibold">{service.title}</h2>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 text-primary" /> {service.serviceArea} · {service.serviceMode}
                    </p>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-lg font-bold text-primary">{formatUSD(service.basePrice)}</span>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3.5" /> {service.estimatedDuration}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="line-clamp-2 px-4 text-sm text-muted-foreground sm:px-5">{service.description}</p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t bg-muted/30 px-4 py-3 sm:px-5">
                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm">
                    <Switch
                      checked={service.isAvailable}
                      disabled={togglingId === service._id}
                      onCheckedChange={(checked) => toggleAvailability(service, checked)}
                      aria-label={`Toggle availability for ${service.title}`}
                    />
                    <span className={service.isAvailable ? "font-medium text-foreground" : "text-muted-foreground"}>
                      {service.isAvailable ? "Available" : "Unavailable"}
                    </span>
                    {service.isAvailable ? (
                      <Eye className="size-3.5 text-muted-foreground" />
                    ) : (
                      <EyeOff className="size-3.5 text-muted-foreground" />
                    )}
                  </label>

                  <div className="flex items-center gap-2">
                    {isPublic && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-full"
                        render={<Link href={`/services/${service._id}`} />}
                        nativeButton={false}
                      >
                        View live
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-full px-3"
                      onClick={() => openEdit(service)}
                    >
                      <Pencil className="size-3.5" /> Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="h-8 rounded-full px-3"
                      onClick={() => setDeleteTarget(service)}
                    >
                      <Trash2 className="size-3.5" /> Delete
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open && !savingEdit) setEditing(null);
        }}
      >
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit service</DialogTitle>
            <DialogDescription>
              Saved changes are sent back to the admin team for approval before appearing publicly.
            </DialogDescription>
          </DialogHeader>
          {editValues && (
            <form onSubmit={saveEdit} className="space-y-4" noValidate>
              <ServiceFormFields
                values={editValues}
                onChange={handleEditChange}
                errors={editErrors}
                idPrefix="edit-service"
                technician={{
                  name: session?.user?.name ?? "",
                  email: session?.user?.email ?? "",
                }}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={savingEdit}
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={savingEdit}>
                  {savingEdit && <Spinner />}
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
        title="Delete this service?"
        description={
          deleteTarget
            ? `“${deleteTarget.title}” will be permanently removed from your listings. Existing bookings keep their service details. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete service"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

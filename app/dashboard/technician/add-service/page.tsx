"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Info, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  EMPTY_SERVICE_FORM,
  ServiceFormFields,
  toServicePayload,
  validateServiceForm,
  type ServiceFormErrors,
  type ServiceFormValues,
} from "@/components/dashboard/service-form";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import type { Service } from "@/lib/types";

export default function AddServicePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [values, setValues] = React.useState<ServiceFormValues>(EMPTY_SERVICE_FORM);
  const [errors, setErrors] = React.useState<ServiceFormErrors>({});
  const [submitting, setSubmitting] = React.useState(false);

  function handleChange(patch: Partial<ServiceFormValues>) {
    setValues((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(patch) as (keyof ServiceFormValues)[]) delete next[key];
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validateServiceForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    setSubmitting(true);
    try {
      await api<Service>("/api/services", {
        method: "POST",
        body: toServicePayload(values),
      });
      toast.success("Service submitted — it will appear publicly once an admin approves it");
      router.push("/dashboard/technician/my-services");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create the service");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/dashboard/technician/my-services"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back to My Services
        </Link>
        <h1 className="mt-3 text-2xl font-bold sm:text-3xl">Add a Service</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a new repair listing. It stays hidden from customers until an admin approves it.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm">
        <Info className="mt-0.5 size-5 shrink-0 text-primary" />
        <p className="text-muted-foreground">
          <span className="font-semibold text-foreground">How approval works:</span> new services
          and any edits to existing services are reviewed by the FixMate admin team before going
          live on the public services page.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
        <ServiceFormFields
          values={values}
          onChange={handleChange}
          errors={errors}
          idPrefix="add-service"
          technician={{
            name: session?.user?.name ?? "",
            email: session?.user?.email ?? "",
          }}
        />

        <div className="mt-7 flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-xl"
            disabled={submitting}
            render={<Link href="/dashboard/technician/my-services" />}
            nativeButton={false}
          >
            Cancel
          </Button>
          <Button type="submit" className="h-10 rounded-xl" disabled={submitting}>
            {submitting ? <Spinner /> : <Plus className="size-4" />}
            {submitting ? "Submitting…" : "Submit for Approval"}
          </Button>
        </div>
      </form>
    </div>
  );
}

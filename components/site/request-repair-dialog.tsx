"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarDays, CheckCircle2 } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { formatUSD, todayISO } from "@/lib/constants";
import type { Booking, Service } from "@/lib/types";

type Errors = Partial<Record<"customerPhone" | "address" | "preferredDate" | "problemDescription", string>>;

export function RequestRepairDialog({
  open,
  onOpenChange,
  service,
  customer,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: Service;
  customer: { name: string; email: string; phone?: string | null; area?: string | null };
}) {
  const today = todayISO();
  const prefillAddress = customer.area
    ? /dhaka/i.test(customer.area)
      ? customer.area
      : `${customer.area}, Dhaka`
    : "";
  const [form, setForm] = React.useState({
    customerPhone: customer.phone ?? "",
    address: prefillAddress,
    preferredDate: "",
    problemDescription: "",
  });
  const [errors, setErrors] = React.useState<Errors>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [created, setCreated] = React.useState<Booking | null>(null);

  // Fresh form each time the dialog opens (keeps the phone/area prefill).
  React.useEffect(() => {
    if (open) {
      setForm({
        customerPhone: customer.phone ?? "",
        address: prefillAddress,
        preferredDate: "",
        problemDescription: "",
      });
      setErrors({});
      setCreated(null);
    }
  }, [open, customer.phone, prefillAddress]);

  function validate() {
    const next: Errors = {};
    const phone = form.customerPhone.trim();
    if (!phone) next.customerPhone = "Phone number is required";
    else if (!/^[+\d][\d\s-]{5,19}$/.test(phone)) next.customerPhone = "Enter a valid phone number";

    const address = form.address.trim();
    if (!address) next.address = "Address is required";
    else if (address.length < 5) next.address = "Address must be at least 5 characters";

    if (!form.preferredDate) next.preferredDate = "Choose a preferred date";
    else if (form.preferredDate < today) next.preferredDate = "Date must be today or in the future";

    const problem = form.problemDescription.trim();
    if (!problem) next.problemDescription = "Describe the problem";
    else if (problem.length < 20) next.problemDescription = "Please write at least 20 characters";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const booking = await api<Booking>("/api/bookings", {
        method: "POST",
        body: {
          serviceId: service._id,
          customerPhone: form.customerPhone.trim(),
          address: form.address.trim(),
          preferredDate: form.preferredDate,
          problemDescription: form.problemDescription.trim(),
        },
      });
      setCreated(booking);
      toast.success("Repair request sent to the technician!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send the request");
    } finally {
      setSubmitting(false);
    }
  }

  const problemLength = form.problemDescription.trim().length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        {created ? (
          <>
            <DialogHeader>
              <span className="grid size-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <CheckCircle2 className="size-6" />
              </span>
              <DialogTitle>Repair request sent!</DialogTitle>
              <DialogDescription>
                {service.technicianName} has been notified about your request for “{service.title}”.
                You will see updates in My Bookings as the job progresses.
              </DialogDescription>
            </DialogHeader>
            <div className="rounded-xl border bg-muted/50 p-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Starting price</span>
                <span className="font-semibold">{formatUSD(service.basePrice)}</span>
              </div>
              <div className="mt-2 flex justify-between gap-3">
                <span className="text-muted-foreground">Preferred date</span>
                <span className="font-medium">{created.preferredDate.slice(0, 10)}</span>
              </div>
              <div className="mt-2 flex justify-between gap-3">
                <span className="text-muted-foreground">Status</span>
                <span className="font-medium text-blue-600 dark:text-blue-400">Requested</span>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Keep browsing
              </Button>
              <Button render={<Link href="/dashboard/customer/bookings" />} nativeButton={false}>
                Go to My Bookings
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Request a repair</DialogTitle>
              <DialogDescription>
                {service.title} · {formatUSD(service.basePrice)} starting price. The technician will
                confirm and schedule your visit.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="req-name">Name</Label>
                  <Input id="req-name" value={customer.name} readOnly disabled />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="req-email">Email</Label>
                  <Input id="req-email" value={customer.email} readOnly disabled />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="req-phone">Phone</Label>
                <Input
                  id="req-phone"
                  placeholder="+880 17xx-xxxxxx"
                  value={form.customerPhone}
                  aria-invalid={Boolean(errors.customerPhone)}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, customerPhone: event.target.value }))
                  }
                />
                {errors.customerPhone && (
                  <p className="text-xs text-destructive">{errors.customerPhone}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="req-address">Service address</Label>
                <Input
                  id="req-address"
                  placeholder="House, road, area, city"
                  value={form.address}
                  aria-invalid={Boolean(errors.address)}
                  onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))}
                />
                {errors.address && <p className="text-xs text-destructive">{errors.address}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="req-date">Preferred date</Label>
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="req-date"
                    type="date"
                    min={today}
                    value={form.preferredDate}
                    aria-invalid={Boolean(errors.preferredDate)}
                    className="pl-9"
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, preferredDate: event.target.value }))
                    }
                  />
                </div>
                {errors.preferredDate && (
                  <p className="text-xs text-destructive">{errors.preferredDate}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="req-problem">Problem description</Label>
                  <span
                    className={`text-xs ${problemLength >= 20 ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}`}
                  >
                    {problemLength}/20 min
                  </span>
                </div>
                <Textarea
                  id="req-problem"
                  rows={4}
                  placeholder="Tell the technician what is wrong, when it started and anything they should bring…"
                  value={form.problemDescription}
                  aria-invalid={Boolean(errors.problemDescription)}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, problemDescription: event.target.value }))
                  }
                />
                {errors.problemDescription && (
                  <p className="text-xs text-destructive">{errors.problemDescription}</p>
                )}
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting && <Spinner />}
                  Send Repair Request
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

import { Check, X } from "lucide-react";

import { formatDateTime } from "@/lib/constants";
import type { Booking } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAIN_STEPS = [
  { key: "requested", label: "Requested" },
  { key: "accepted", label: "Accepted" },
  { key: "in-progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
  { key: "paid", label: "Paid" },
] as const;

// Visual step tracker built from booking.statusHistory + paymentStatus.
export function BookingTimeline({ booking }: { booking: Booking }) {
  const history = booking.statusHistory ?? [];
  const stopped = booking.status === "rejected" || booking.status === "cancelled";

  const reachedAt = (key: string) => {
    if (key === "paid") {
      return booking.paymentStatus === "paid" ? booking.paidAt : undefined;
    }
    return history.find((entry) => entry.status === key)?.changedAt;
  };

  const lastReachedIndex = stopped
    ? 0
    : MAIN_STEPS.reduce((last, step, index) => (reachedAt(step.key) ? index : last), 0);

  const stoppedEntry = stopped
    ? history.find((entry) => entry.status === booking.status)
    : undefined;

  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Job timeline
      </p>
      <ol className="mt-4 flex flex-col gap-0 sm:flex-row sm:items-start sm:gap-0">
        {MAIN_STEPS.slice(0, stopped ? 1 : undefined).map((step, index) => {
          const reached = index <= lastReachedIndex;
          const at = reachedAt(step.key);
          return (
            <li key={step.key} className="relative flex flex-1 gap-3 pb-5 last:pb-0 sm:flex-col sm:items-center sm:gap-0 sm:pb-0 sm:text-center">
              {index < MAIN_STEPS.length - 1 && (
                <span
                  className={cn(
                    "absolute top-3.5 left-[13px] h-full w-0.5 sm:top-[13px] sm:left-1/2 sm:h-0.5 sm:w-full",
                    index < lastReachedIndex && !stopped ? "bg-primary" : "bg-border"
                  )}
                  aria-hidden="true"
                />
              )}
              <span
                className={cn(
                  "relative z-10 grid size-7 shrink-0 place-items-center rounded-full border-2 text-[11px] font-bold",
                  reached
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground"
                )}
              >
                {reached ? <Check className="size-3.5" strokeWidth={3} /> : index + 1}
              </span>
              <div className="sm:mt-2 sm:px-1">
                <p className={cn("text-sm font-medium", reached ? "text-foreground" : "text-muted-foreground")}>
                  {step.label}
                </p>
                {at && <p className="text-[11px] text-muted-foreground">{formatDateTime(at)}</p>}
              </div>
            </li>
          );
        })}

        {stopped && stoppedEntry && (
          <li className="relative flex flex-1 gap-3 sm:flex-col sm:items-center sm:gap-0 sm:text-center">
            <span className="relative z-10 grid size-7 shrink-0 place-items-center rounded-full border-2 border-red-400 bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-300">
              <X className="size-3.5" strokeWidth={3} />
            </span>
            <div className="sm:mt-2 sm:px-1">
              <p className="text-sm font-medium text-red-600 dark:text-red-400">
                {booking.status === "rejected" ? "Rejected" : "Cancelled"}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {formatDateTime(stoppedEntry.changedAt)}
              </p>
            </div>
          </li>
        )}
      </ol>
    </div>
  );
}

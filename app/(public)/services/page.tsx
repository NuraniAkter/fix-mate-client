import { Suspense } from "react";
import ServicesBrowser from "./services-browser";
import { ServiceCardSkeleton } from "@/components/shared/service-card";

export const metadata = {
  title: "Browse Repair Services",
  description:
    "Search, filter and sort approved repair services from verified FixMate technicians.",
};

function ServicesFallback() {
  return (
    <div className="fm-wrap py-10">
      <div className="h-8 w-56 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <ServiceCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<ServicesFallback />}>
      <ServicesBrowser />
    </Suspense>
  );
}

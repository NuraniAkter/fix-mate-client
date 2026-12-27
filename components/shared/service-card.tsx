import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, Wrench } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/site/category-icon";
import { formatUSD } from "@/lib/constants";
import type { Service } from "@/lib/types";

// Equal-height service card used on the home page and browse services grid.
export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="group fm-card-hover flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        <img
          src={service.image}
          alt={service.title}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <Badge className="absolute top-3 left-3 border-0 bg-background/90 text-foreground shadow-sm backdrop-blur">
          <CategoryIcon category={service.category} className="size-3.5 text-primary" />
          {service.category}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 min-h-[3rem] text-lg leading-snug font-semibold transition-colors group-hover:text-primary">
          {service.title}
        </h3>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Wrench className="size-3.5 shrink-0 text-primary" />
            {service.serviceMode}
          </span>
          <span className="inline-flex max-w-full items-center gap-1">
            <MapPin className="size-3.5 shrink-0 text-primary" />
            <span className="line-clamp-1">{service.serviceArea}</span>
          </span>
          {service.estimatedDuration && (
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5 shrink-0 text-primary" />
              {service.estimatedDuration}
            </span>
          )}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between gap-3 border-t pt-4">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Starting from</p>
              <p className="text-xl font-bold text-primary">{formatUSD(service.basePrice)}</p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                by {service.technicianName}
              </p>
            </div>
            <Button
              size="sm"
              className="h-9 shrink-0 rounded-full px-4 shadow-sm"
              render={<Link href={`/services/${service._id}`} />}
              nativeButton={false}
            >
              View Details <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ServiceCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="aspect-[16/10] w-full animate-pulse bg-muted" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="h-5 w-4/5 animate-pulse rounded bg-muted" />
        <div className="h-4 w-3/5 animate-pulse rounded bg-muted" />
        <div className="mt-auto flex items-center justify-between border-t pt-4">
          <div className="h-10 w-20 animate-pulse rounded bg-muted" />
          <div className="h-9 w-28 animate-pulse rounded-full bg-muted" />
        </div>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ServiceCard, ServiceCardSkeleton } from "@/components/shared/service-card";
import { api } from "@/lib/api";
import { CATEGORIES, SERVICE_MODES } from "@/lib/constants";
import type { ServiceListResponse } from "@/lib/types";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

const SELECT_CLASS =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export default function ServicesBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const serviceMode = searchParams.get("serviceMode") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const page = Math.max(Number(searchParams.get("page")) || 1, 1);

  const [searchInput, setSearchInput] = React.useState(search);
  const [data, setData] = React.useState<ServiceListResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Keep the search box in sync when the URL changes (back/forward, home category links).
  React.useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const updateParams = React.useCallback(
    (patch: Record<string, string | number | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === null || value === "" || value === undefined) params.delete(key);
        else params.set(key, String(value));
      }
      if (!("page" in patch)) params.delete("page");
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Debounced search: every filter lives in the URL so reloads keep them.
  React.useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return;
    const timer = setTimeout(() => updateParams({ search: trimmed || null }), 350);
    return () => clearTimeout(timer);
  }, [searchInput, search, updateParams]);

  // All search, filtering, sorting and pagination happen on the server.
  React.useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (serviceMode) params.set("serviceMode", serviceMode);
    params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", "9");

    setLoading(true);
    setError(null);
    api<ServiceListResponse>(`/api/services?${params.toString()}`, { auth: false })
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err: Error) => {
        if (active) setError(err.message || "Could not load services");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, serviceMode, sort, page]);

  const hasFilters = Boolean(search || category || serviceMode || sort !== "newest");
  const clearFilters = () => {
    setSearchInput("");
    router.replace(pathname, { scroll: false });
  };

  const totalPages = data?.totalPages ?? 1;
  const currentPage = data?.page ?? page;

  return (
    <div>
      <section className="fm-hero-bg border-b">
        <div className="fm-wrap py-10 lg:py-14">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">Browse services</p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Find the right repair, fast</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Every service below is reviewed and approved by FixMate. Search by title or category,
            filter by service mode and sort by price.
          </p>

          <div className="mt-7 rounded-2xl border bg-card p-4 shadow-sm">
            <div className="grid gap-3 lg:grid-cols-12">
              <div className="relative lg:col-span-5">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search by title or category…"
                  aria-label="Search services"
                  className="h-10 w-full rounded-lg border border-input bg-background pr-9 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
                {searchInput && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchInput("")}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>

              <div className="lg:col-span-2">
                <select
                  aria-label="Filter by category"
                  value={category}
                  onChange={(event) => updateParams({ category: event.target.value || null })}
                  className={SELECT_CLASS}
                >
                  <option value="">All categories</option>
                  {CATEGORIES.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <select
                  aria-label="Filter by service mode"
                  value={serviceMode}
                  onChange={(event) => updateParams({ serviceMode: event.target.value || null })}
                  className={SELECT_CLASS}
                >
                  <option value="">All service modes</option>
                  {SERVICE_MODES.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <select
                  aria-label="Sort services"
                  value={sort}
                  onChange={(event) =>
                    updateParams({ sort: event.target.value === "newest" ? null : event.target.value })
                  }
                  className={SELECT_CLASS}
                >
                  {SORT_OPTIONS.map((item) => (
                    <option key={item.value} value={item.value}>{item.label}</option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-1">
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 w-full"
                  disabled={!hasFilters}
                  onClick={clearFilters}
                  title="Reset all filters"
                >
                  <RotateCcw className="size-4" /> <span className="lg:hidden">Reset</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="fm-wrap py-8 lg:py-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">
            {loading ? (
              "Loading services…"
            ) : (
              <>
                Showing <span className="font-semibold text-foreground">{data?.total ?? 0}</span>{" "}
                approved {(data?.total ?? 0) === 1 ? "service" : "services"}
                {category && <> in <span className="font-medium text-foreground">{category}</span></>}
                {search && <> for “<span className="font-medium text-foreground">{search}</span>”</>}
              </>
            )}
          </p>
          {hasFilters && (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <SlidersHorizontal className="size-3.5" /> Filters active
            </span>
          )}
        </div>

        {error ? (
          <EmptyState
            icon={SlidersHorizontal}
            title="Something went wrong"
            description={error}
            action={<Button onClick={() => router.refresh()}>Try again</Button>}
          />
        ) : loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <ServiceCardSkeleton key={index} />
            ))}
          </div>
        ) : data && data.services.length > 0 ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.services.map((service) => (
                <ServiceCard key={service._id} service={service} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-full px-3"
                  disabled={currentPage <= 1}
                  onClick={() => updateParams({ page: currentPage - 1 })}
                >
                  <ChevronLeft className="size-4" /> Previous
                </Button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                  <Button
                    key={number}
                    size="sm"
                    variant={number === currentPage ? "default" : "outline"}
                    className="size-9 rounded-full px-0"
                    aria-current={number === currentPage ? "page" : undefined}
                    onClick={() => updateParams({ page: number })}
                  >
                    {number}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-full px-3"
                  disabled={currentPage >= totalPages}
                  onClick={() => updateParams({ page: currentPage + 1 })}
                >
                  Next <ChevronRight className="size-4" />
                </Button>
              </nav>
            )}
          </>
        ) : (
          <EmptyState
            icon={Search}
            title="No services match your filters"
            description="Try a different search term or category, or reset the filters to see every approved service."
            action={
              <Button onClick={clearFilters}>
                <RotateCcw className="size-4" /> Clear filters
              </Button>
            }
          />
        )}
      </section>
    </div>
  );
}

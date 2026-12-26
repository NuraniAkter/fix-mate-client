import { Spinner } from "@/components/ui/spinner";

export default function Loading() {
  return (
    <div className="fm-hero-bg grid min-h-[70vh] place-items-center">
      <div className="flex flex-col items-center gap-4">
        <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
          <Spinner className="size-7" />
        </span>
        <div className="text-center">
          <p className="text-sm font-semibold">Getting things ready…</p>
          <p className="mt-1 text-xs text-muted-foreground">Loading FixMate for you</p>
        </div>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Spinner } from "@/components/ui/spinner";
import { useSession } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/constants";
import type { Role } from "@/lib/types";

// /dashboard has no content of its own: send each user to their role dashboard.
export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  React.useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(dashboardPath((session.user as { role?: Role }).role));
    }
  }, [isPending, session, router]);

  return (
    <div className="flex flex-col items-center gap-3 py-20 text-sm text-muted-foreground">
      <Spinner className="size-6 text-primary" />
      Taking you to your dashboard…
    </div>
  );
}

import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, STATUS_STYLES } from "@/lib/constants";
import { cn } from "@/lib/utils";

// Consistent status colours across every dashboard and table.
export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "rounded-full px-2.5 py-0.5  text-xs font-semibold",
        STATUS_STYLES[status] ?? "",
        className
      )}
    >
      {STATUS_LABELS[status] ?? status}
    </Badge>
  );
}






import { cn } from "@/lib/utils";

function getInitials(name?: string | null) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UserAvatar({
  name,
  image,
  className,
}: {
  name?: string | null;
  image?: string | null;
  className?: string;
}) {
  if (image) {
    return (
      <img
        src={image}
        alt={name || "Profile"}
        className={cn(
          "size-9 shrink-0 rounded-full border border-border object-cover",
          className
        )}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[oklch(0.4_0.075_192)] to-[oklch(0.25_0.05_207)] text-sm font-bold tracking-wide text-white shadow-sm shadow-primary/25 ring-1 ring-white/20",
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}

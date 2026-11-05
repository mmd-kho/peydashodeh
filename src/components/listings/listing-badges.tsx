import { Badge } from "@/components/ui/badge";
import { ITEM_TYPE_CONFIG, STATUS_CONFIG } from "@/lib/constants";
import type { ItemType, ListingStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Type badge — never color-only: text label is always present. */
export function ItemTypeBadge({
  type,
  className,
}: {
  type: ItemType;
  className?: string;
}) {
  const cfg = ITEM_TYPE_CONFIG[type];
  return (
    <Badge
      variant="outline"
      className={cn(
        "border font-medium",
        cfg.className,
        className,
      )}
    >
      {cfg.label}
    </Badge>
  );
}

/** Status badge with a colored dot + Persian label (not color-only). */
export function StatusBadge({
  status,
  className,
}: {
  status: ListingStatus;
  className?: string;
}) {
  const cfg = STATUS_CONFIG[status];
  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 border font-medium", cfg.className, className)}
    >
      <span
        aria-hidden="true"
        className={cn("h-1.5 w-1.5 rounded-full", cfg.dotClassName)}
      />
      {cfg.label}
    </Badge>
  );
}

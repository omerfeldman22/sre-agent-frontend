import {
  Badge,
  type BadgeProps,
} from "@fluentui/react-components";
import type { OrderStatus } from "../types";

const statusConfig: Record<
  OrderStatus,
  { color: BadgeProps["color"]; appearance: BadgeProps["appearance"] }
> = {
  Pending: { color: "warning", appearance: "filled" },
  Processing: { color: "brand", appearance: "filled" },
  Shipped: { color: "informative", appearance: "filled" },
  Delivered: { color: "success", appearance: "filled" },
  Failed: { color: "danger", appearance: "filled" },
};

interface StatusBadgeProps {
  status: OrderStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const cfg = statusConfig[status] ?? { color: "informative" as const, appearance: "filled" as const };
  return (
    <Badge color={cfg.color} appearance={cfg.appearance}>
      {status}
    </Badge>
  );
}

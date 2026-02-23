import { useParams, useNavigate } from "react-router-dom";
import {
  Card,
  Text,
  Button,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  ArrowLeftRegular,
  CheckmarkCircleRegular,
  ClockRegular,
  DismissCircleRegular,
  VehicleTruckProfileRegular,
  BoxRegular,
} from "@fluentui/react-icons";
import { useOrder } from "../hooks/useOrders";
import { StatusBadge } from "../components/StatusBadge";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorBanner } from "../components/ErrorBanner";
import type { OrderStatus } from "../types";

const useStyles = makeStyles({
  page: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalL,
    maxWidth: "900px",
  },
  card: {
    padding: tokens.spacingHorizontalXL,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalM,
  },
  meta: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
  },
  timeline: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
    paddingLeft: tokens.spacingHorizontalL,
    borderLeft: `2px solid ${tokens.colorNeutralStroke1}`,
  },
  timelineItem: {
    display: "flex",
    gap: tokens.spacingHorizontalM,
    alignItems: "center",
  },
  totalRow: {
    display: "flex",
    justifyContent: "flex-end",
    gap: tokens.spacingHorizontalM,
    alignItems: "center",
    paddingTop: tokens.spacingVerticalM,
  },
});

const STATUS_ICONS: Record<OrderStatus, React.ReactNode> = {
  Pending: <ClockRegular />,
  Processing: <BoxRegular />,
  Shipped: <VehicleTruckProfileRegular />,
  Delivered: <CheckmarkCircleRegular />,
  Failed: <DismissCircleRegular />,
};

export function OrderDetail() {
  const styles = useStyles();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: order, loading, error, refetch } = useOrder(id);

  if (loading) return <LoadingSpinner label="Loading order..." />;
  if (error) return <ErrorBanner message={error} onRetry={refetch} />;
  if (!order) return <ErrorBanner message="Order not found" />;

  return (
    <div className={styles.page}>
      <Button
        appearance="subtle"
        icon={<ArrowLeftRegular />}
        onClick={() => navigate("/orders")}
      >
        Back to Orders
      </Button>

      <Card className={styles.card}>
        <div className={styles.header}>
          <div className={styles.meta}>
            <Text as="h2" size={700} weight="bold">
              Order #{order.id.slice(0, 8)}
            </Text>
            <Text size={300} style={{ color: tokens.colorNeutralForeground3 }}>
              Placed on {new Date(order.createdAt).toLocaleString()}
            </Text>
            <Text size={400}>
              Customer: <Text weight="semibold">{order.customerName}</Text>
            </Text>
            <Text size={300}>{order.customerEmail}</Text>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <Divider style={{ margin: `${tokens.spacingVerticalL} 0` }} />

        <Text as="h3" size={500} weight="semibold">
          Order Items
        </Text>
        <Table aria-label="Order items">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Product</TableHeaderCell>
              <TableHeaderCell>Qty</TableHeaderCell>
              <TableHeaderCell>Unit Price</TableHeaderCell>
              <TableHeaderCell>Total</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {order.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.productName}</TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell>${item.unitPrice.toFixed(2)}</TableCell>
                <TableCell>
                  <Text weight="semibold">
                    ${item.totalPrice.toFixed(2)}
                  </Text>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className={styles.totalRow}>
          <Text size={500}>Total:</Text>
          <Text size={600} weight="bold">
            ${order.totalAmount.toFixed(2)}
          </Text>
        </div>
      </Card>

      <Card className={styles.card}>
        <Text as="h3" size={500} weight="semibold">
          Status History
        </Text>
        <div className={styles.timeline}>
          {order.statusHistory.map((change, i) => (
            <div key={i} className={styles.timelineItem}>
              {STATUS_ICONS[change.status]}
              <div>
                <Text weight="semibold">{change.status}</Text>
                <Text
                  size={200}
                  style={{
                    marginLeft: tokens.spacingHorizontalS,
                    color: tokens.colorNeutralForeground3,
                  }}
                >
                  {new Date(change.timestamp).toLocaleString()}
                </Text>
                {change.note && (
                  <Text
                    block
                    size={200}
                    style={{ color: tokens.colorNeutralForeground3 }}
                  >
                    {change.note}
                  </Text>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

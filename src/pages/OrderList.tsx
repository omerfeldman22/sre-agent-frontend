import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Text,
  Button,
  Dropdown,
  Option,
  makeStyles,
  tokens,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from "@fluentui/react-components";
import { AddRegular, EyeRegular } from "@fluentui/react-icons";
import { useOrders } from "../hooks/useOrders";
import { StatusBadge } from "../components/StatusBadge";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { EmptyState } from "../components/EmptyState";
import type { OrderStatus } from "../types";

const useStyles = makeStyles({
  page: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalL,
  },
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalM,
  },
  filters: {
    display: "flex",
    gap: tokens.spacingHorizontalM,
    alignItems: "center",
  },
  pagination: {
    display: "flex",
    justifyContent: "center",
    gap: tokens.spacingHorizontalM,
    alignItems: "center",
  },
});

const STATUS_OPTIONS: (OrderStatus | "All")[] = [
  "All",
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Failed",
];

export function OrderList() {
  const styles = useStyles();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "All">("All");
  const [page, setPage] = useState(1);

  const { data, loading, error, refetch } = useOrders({
    status: statusFilter === "All" ? undefined : statusFilter,
    page,
    pageSize: 10,
  });

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Text as="h1" size={800} weight="bold">
          Orders
        </Text>
        <Button
          appearance="primary"
          icon={<AddRegular />}
          onClick={() => navigate("/orders/create")}
        >
          New Order
        </Button>
      </div>

      <div className={styles.filters}>
        <Text weight="semibold">Status:</Text>
        <Dropdown
          value={statusFilter}
          onOptionSelect={(_, d) => {
            setStatusFilter((d.optionValue as OrderStatus | "All") ?? "All");
            setPage(1);
          }}
          style={{ minWidth: "150px" }}
        >
          {STATUS_OPTIONS.map((s) => (
            <Option key={s} value={s}>
              {s}
            </Option>
          ))}
        </Dropdown>
      </div>

      {error && <ErrorBanner message={error} onRetry={refetch} />}
      {loading && <LoadingSpinner label="Loading orders..." />}

      {!loading && !error && data && data.items.length === 0 && (
        <EmptyState
          title="No orders yet"
          message="Create your first order to get started."
          action={
            <Button
              appearance="primary"
              icon={<AddRegular />}
              onClick={() => navigate("/orders/create")}
            >
              Create Order
            </Button>
          }
        />
      )}

      {!loading && data && data.items.length > 0 && (
        <>
          <Table aria-label="Orders table">
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Order ID</TableHeaderCell>
                <TableHeaderCell>Customer</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Items</TableHeaderCell>
                <TableHeaderCell>Total</TableHeaderCell>
                <TableHeaderCell>Date</TableHeaderCell>
                <TableHeaderCell>Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <Text font="monospace" size={200}>
                      {order.id.slice(0, 8)}...
                    </Text>
                  </TableCell>
                  <TableCell>{order.customerName}</TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell>{order.items.length}</TableCell>
                  <TableCell>
                    <Text weight="semibold">
                      ${order.totalAmount.toFixed(2)}
                    </Text>
                  </TableCell>
                  <TableCell>
                    {new Date(order.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Button
                      appearance="subtle"
                      icon={<EyeRegular />}
                      onClick={() => navigate(`/orders/${order.id}`)}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {data.totalPages > 1 && (
            <div className={styles.pagination}>
              <Button
                appearance="subtle"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Text>
                Page {page} of {data.totalPages}
              </Text>
              <Button
                appearance="subtle"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

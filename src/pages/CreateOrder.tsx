import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Card,
  Text,
  Input,
  Button,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  SpinButton,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  ArrowLeftRegular,
  DeleteRegular,
  SendRegular,
  AddRegular,
} from "@fluentui/react-icons";
import { useProducts } from "../hooks/useProducts";
import { createOrder } from "../services/orderService";
import { ErrorBanner } from "../components/ErrorBanner";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { trackEvent } from "../telemetry/appInsights";
import type { Product } from "../types";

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
  form: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
  },
  row: {
    display: "flex",
    gap: tokens.spacingHorizontalM,
    flexWrap: "wrap",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
    flex: "1 1 250px",
  },
  totalRow: {
    display: "flex",
    justifyContent: "flex-end",
    gap: tokens.spacingHorizontalM,
    alignItems: "center",
    paddingTop: tokens.spacingVerticalM,
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: tokens.spacingHorizontalM,
  },
  productSelector: {
    display: "flex",
    gap: tokens.spacingHorizontalM,
    alignItems: "end",
    flexWrap: "wrap",
  },
});

interface OrderLine {
  product: Product;
  quantity: number;
}

export function CreateOrder() {
  const styles = useStyles();
  const navigate = useNavigate();
  const location = useLocation();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [lines, setLines] = useState<OrderLine[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Load available products for the product picker
  const { data: productsData, loading: productsLoading } = useProducts({
    pageSize: 100,
  });

  // Pre-select product if navigating from product detail
  useEffect(() => {
    const preselected = (location.state as { preselectedProduct?: Product })
      ?.preselectedProduct;
    if (preselected) {
      setLines([{ product: preselected, quantity: 1 }]);
    }
  }, [location.state]);

  const availableProducts = (productsData?.items ?? []).filter(
    (p) => !lines.some((l) => l.product.id === p.id)
  );

  const addProduct = (product: Product) => {
    setLines((prev) => [...prev, { product, quantity: 1 }]);
  };

  const removeLine = (productId: string) => {
    setLines((prev) => prev.filter((l) => l.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    setLines((prev) =>
      prev.map((l) =>
        l.product.id === productId ? { ...l, quantity: Math.max(1, quantity) } : l
      )
    );
  };

  const total = lines.reduce(
    (sum, l) => sum + l.product.price * l.quantity,
    0
  );

  const handleSubmit = async () => {
    if (!customerName || !customerEmail || lines.length === 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const order = await createOrder({
        customerName,
        customerEmail,
        items: lines.map((l) => ({
          productId: l.product.id,
          quantity: l.quantity,
        })),
      });
      trackEvent("order_created", {
        orderId: order.id,
        itemCount: String(lines.length),
        totalAmount: String(total),
      });
      navigate(`/orders/${order.id}`);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to create order"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <Button
        appearance="subtle"
        icon={<ArrowLeftRegular />}
        onClick={() => navigate("/orders")}
      >
        Back to Orders
      </Button>

      <Text as="h1" size={800} weight="bold">
        Create New Order
      </Text>

      {submitError && (
        <ErrorBanner message={submitError} onDismiss={() => setSubmitError(null)} />
      )}

      <Card className={styles.card}>
        <Text as="h3" size={500} weight="semibold">
          Customer Information
        </Text>
        <div className={styles.form}>
          <div className={styles.row}>
            <div className={styles.field}>
              <Text size={300} weight="semibold">
                Name *
              </Text>
              <Input
                placeholder="Customer name"
                value={customerName}
                onChange={(_, d) => setCustomerName(d.value)}
              />
            </div>
            <div className={styles.field}>
              <Text size={300} weight="semibold">
                Email *
              </Text>
              <Input
                type="email"
                placeholder="customer@example.com"
                value={customerEmail}
                onChange={(_, d) => setCustomerEmail(d.value)}
              />
            </div>
          </div>
        </div>
      </Card>

      <Card className={styles.card}>
        <Text as="h3" size={500} weight="semibold">
          Order Items
        </Text>

        {productsLoading && <LoadingSpinner label="Loading products..." />}

        {!productsLoading && availableProducts.length > 0 && (
          <div className={styles.productSelector}>
            <Text size={300}>Add product:</Text>
            {availableProducts.slice(0, 6).map((p) => (
              <Button
                key={p.id}
                appearance="outline"
                size="small"
                icon={<AddRegular />}
                onClick={() => addProduct(p)}
              >
                {p.name}
              </Button>
            ))}
          </div>
        )}

        {lines.length > 0 && (
          <>
            <Divider style={{ margin: `${tokens.spacingVerticalM} 0` }} />
            <Table aria-label="Order items">
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Product</TableHeaderCell>
                  <TableHeaderCell>Price</TableHeaderCell>
                  <TableHeaderCell>Quantity</TableHeaderCell>
                  <TableHeaderCell>Subtotal</TableHeaderCell>
                  <TableHeaderCell>Actions</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lines.map((line) => (
                  <TableRow key={line.product.id}>
                    <TableCell>{line.product.name}</TableCell>
                    <TableCell>${line.product.price.toFixed(2)}</TableCell>
                    <TableCell>
                      <SpinButton
                        min={1}
                        max={line.product.stock}
                        value={line.quantity}
                        onChange={(_, d) =>
                          updateQuantity(
                            line.product.id,
                            d.value ?? line.quantity
                          )
                        }
                        style={{ width: "100px" }}
                      />
                    </TableCell>
                    <TableCell>
                      <Text weight="semibold">
                        ${(line.product.price * line.quantity).toFixed(2)}
                      </Text>
                    </TableCell>
                    <TableCell>
                      <Button
                        appearance="subtle"
                        icon={<DeleteRegular />}
                        onClick={() => removeLine(line.product.id)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className={styles.totalRow}>
              <Text size={500}>Total:</Text>
              <Text size={600} weight="bold">
                ${total.toFixed(2)}
              </Text>
            </div>
          </>
        )}
      </Card>

      <div className={styles.actions}>
        <Button appearance="secondary" onClick={() => navigate("/orders")}>
          Cancel
        </Button>
        <Button
          appearance="primary"
          icon={<SendRegular />}
          disabled={
            !customerName || !customerEmail || lines.length === 0 || submitting
          }
          onClick={handleSubmit}
        >
          {submitting ? "Submitting..." : "Place Order"}
        </Button>
      </div>
    </div>
  );
}

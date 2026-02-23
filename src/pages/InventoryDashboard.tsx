import {
  Card,
  Text,
  Badge,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  ProgressBar,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  WarningRegular,
  CheckmarkCircleRegular,
} from "@fluentui/react-icons";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { useInventory } from "../hooks/useInventory";
import { MetricCard } from "../components/MetricCard";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { EmptyState } from "../components/EmptyState";

const useStyles = makeStyles({
  page: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalL,
  },
  metricsRow: {
    display: "flex",
    gap: tokens.spacingHorizontalL,
    flexWrap: "wrap",
  },
  chartCard: {
    padding: tokens.spacingHorizontalXL,
  },
  chartContainer: {
    width: "100%",
    height: "350px",
  },
});

export function InventoryDashboard() {
  const styles = useStyles();
  const { data: inventory, loading, error, refetch } = useInventory();

  if (loading) return <LoadingSpinner label="Loading inventory..." />;
  if (error) return <ErrorBanner message={error} onRetry={refetch} />;
  if (inventory.length === 0)
    return (
      <EmptyState
        title="No inventory data"
        message="Inventory data will appear here once products are stocked."
      />
    );

  const totalStock = inventory.reduce((s, i) => s + i.currentStock, 0);
  const lowStockItems = inventory.filter(
    (i) => i.availableStock <= i.reorderLevel
  );
  const outOfStock = inventory.filter((i) => i.availableStock === 0);
  const avgStockLevel =
    inventory.length > 0 ? Math.round(totalStock / inventory.length) : 0;

  const chartData = inventory.map((item) => ({
    name: item.productName.length > 12
      ? item.productName.slice(0, 12) + "…"
      : item.productName,
    stock: item.availableStock,
    reserved: item.reservedStock,
    reorderLevel: item.reorderLevel,
  }));

  const BRAND_COLOR = "#0078d4";
  const WARNING_COLOR = "#d83b01";
  const RESERVED_COLOR = "#8764b8";

  return (
    <div className={styles.page}>
      <Text as="h1" size={800} weight="bold">
        Inventory Dashboard
      </Text>

      <div className={styles.metricsRow}>
        <MetricCard
          title="Total Stock"
          value={totalStock.toLocaleString()}
          description="Units across all products"
        />
        <MetricCard
          title="Avg Stock / Product"
          value={avgStockLevel}
          description="Mean stock level"
        />
        <MetricCard
          title="Low Stock Alerts"
          value={lowStockItems.length}
          description="Below reorder level"
          icon={
            lowStockItems.length > 0 ? (
              <WarningRegular style={{ color: WARNING_COLOR }} />
            ) : (
              <CheckmarkCircleRegular style={{ color: "green" }} />
            )
          }
        />
        <MetricCard
          title="Out of Stock"
          value={outOfStock.length}
          description="Zero available"
          icon={
            outOfStock.length > 0 ? (
              <WarningRegular style={{ color: "red" }} />
            ) : (
              <CheckmarkCircleRegular style={{ color: "green" }} />
            )
          }
        />
      </div>

      <Card className={styles.chartCard}>
        <Text as="h3" size={500} weight="semibold">
          Stock Levels by Product
        </Text>
        <div className={styles.chartContainer}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="stock" name="Available" stackId="a">
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.stock <= entry.reorderLevel
                        ? WARNING_COLOR
                        : BRAND_COLOR
                    }
                  />
                ))}
              </Bar>
              <Bar dataKey="reserved" name="Reserved" stackId="a" fill={RESERVED_COLOR} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className={styles.chartCard}>
        <Text as="h3" size={500} weight="semibold">
          Inventory Details
        </Text>
        <Table aria-label="Inventory table">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Product</TableHeaderCell>
              <TableHeaderCell>Category</TableHeaderCell>
              <TableHeaderCell>Available</TableHeaderCell>
              <TableHeaderCell>Reserved</TableHeaderCell>
              <TableHeaderCell>Stock Level</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Last Restocked</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {inventory.map((item) => {
              const ratio =
                item.reorderLevel > 0
                  ? Math.min(item.availableStock / (item.reorderLevel * 3), 1)
                  : 1;
              const isLow = item.availableStock <= item.reorderLevel;
              const isOut = item.availableStock === 0;

              return (
                <TableRow key={item.id}>
                  <TableCell>
                    <Text weight="semibold">{item.productName}</Text>
                  </TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell>{item.availableStock}</TableCell>
                  <TableCell>{item.reservedStock}</TableCell>
                  <TableCell style={{ minWidth: "120px" }}>
                    <ProgressBar
                      value={ratio}
                      color={isOut ? "error" : isLow ? "warning" : "brand"}
                      thickness="large"
                    />
                  </TableCell>
                  <TableCell>
                    {isOut ? (
                      <Badge color="danger" appearance="filled">
                        Out of Stock
                      </Badge>
                    ) : isLow ? (
                      <Badge color="warning" appearance="filled">
                        Low Stock
                      </Badge>
                    ) : (
                      <Badge color="success" appearance="filled">
                        In Stock
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date(item.lastRestocked).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

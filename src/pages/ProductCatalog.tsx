import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardHeader,
  CardPreview,
  Text,
  Input,
  Dropdown,
  Option,
  Button,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import { SearchRegular } from "@fluentui/react-icons";
import { useProducts } from "../hooks/useProducts";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { EmptyState } from "../components/EmptyState";
import { trackEvent } from "../telemetry/appInsights";

const useStyles = makeStyles({
  page: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalL,
  },
  filters: {
    display: "flex",
    gap: tokens.spacingHorizontalM,
    flexWrap: "wrap",
    alignItems: "end",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: tokens.spacingHorizontalL,
  },
  card: {
    cursor: "pointer",
    transitionDuration: tokens.durationNormal,
    ":hover": {
      boxShadow: tokens.shadow8,
    },
  },
  cardPreview: {
    height: "160px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.colorNeutralBackground3,
    fontSize: "48px",
  },
  cardBody: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
    padding: tokens.spacingHorizontalM,
    paddingBottom: tokens.spacingVerticalM,
  },
  price: {
    color: tokens.colorBrandForeground1,
    fontWeight: tokens.fontWeightBold,
    fontSize: tokens.fontSizeBase500,
  },
  stock: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
  },
  pagination: {
    display: "flex",
    justifyContent: "center",
    gap: tokens.spacingHorizontalM,
    alignItems: "center",
  },
});

const CATEGORIES = ["All", "Electronics", "Clothing", "Food", "Books", "Home"];
const EMOJI_MAP: Record<string, string> = {
  Electronics: "💻",
  Clothing: "👕",
  Food: "🍎",
  Books: "📚",
  Home: "🏠",
};

export function ProductCatalog() {
  const styles = useStyles();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);

  const { data, loading, error, refetch } = useProducts({
    search: search || undefined,
    category: category === "All" ? undefined : category,
    page,
    pageSize: 12,
  });

  const handleProductClick = (productId: string) => {
    trackEvent("product_viewed", { productId });
    navigate(`/products/${productId}`);
  };

  return (
    <div className={styles.page}>
      <Text as="h1" size={800} weight="bold">
        Product Catalog
      </Text>

      <div className={styles.filters}>
        <Input
          placeholder="Search products..."
          contentBefore={<SearchRegular />}
          value={search}
          onChange={(_, d) => {
            setSearch(d.value);
            setPage(1);
          }}
          style={{ minWidth: "250px" }}
        />
        <Dropdown
          placeholder="Category"
          value={category}
          onOptionSelect={(_, d) => {
            setCategory(d.optionValue ?? "All");
            setPage(1);
          }}
          style={{ minWidth: "160px" }}
        >
          {CATEGORIES.map((c) => (
            <Option key={c} value={c}>
              {c}
            </Option>
          ))}
        </Dropdown>
      </div>

      {error && <ErrorBanner message={error} onRetry={refetch} />}
      {loading && <LoadingSpinner label="Loading products..." />}

      {!loading && !error && data && data.items.length === 0 && (
        <EmptyState
          title="No products found"
          message="Try adjusting your search or filter criteria."
        />
      )}

      {!loading && data && data.items.length > 0 && (
        <>
          <div className={styles.grid}>
            {data.items.map((product) => (
              <Card
                key={product.id}
                className={styles.card}
                onClick={() => handleProductClick(product.id)}
              >
                <CardPreview className={styles.cardPreview}>
                  {EMOJI_MAP[product.category] ?? "📦"}
                </CardPreview>
                <CardHeader
                  header={<Text weight="semibold">{product.name}</Text>}
                  description={
                    <Text size={200} truncate wrap={false}>
                      {product.category}
                    </Text>
                  }
                />
                <div className={styles.cardBody}>
                  <Text className={styles.price}>
                    ${product.price.toFixed(2)}
                  </Text>
                  <Text className={styles.stock}>
                    {product.stock > 0
                      ? `${product.stock} in stock`
                      : "Out of stock"}
                  </Text>
                </div>
              </Card>
            ))}
          </div>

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

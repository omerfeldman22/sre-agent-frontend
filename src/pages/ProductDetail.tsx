import { useParams, useNavigate } from "react-router-dom";
import {
  Card,
  Text,
  Button,
  Badge,
  Divider,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import { ArrowLeftRegular, CartRegular } from "@fluentui/react-icons";
import { useProduct } from "../hooks/useProducts";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorBanner } from "../components/ErrorBanner";

const useStyles = makeStyles({
  page: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalL,
    maxWidth: "800px",
  },
  backButton: {
    alignSelf: "flex-start",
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
  preview: {
    height: "200px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.colorNeutralBackground3,
    borderRadius: tokens.borderRadiusMedium,
    fontSize: "80px",
    marginBottom: tokens.spacingVerticalL,
  },
  price: {
    fontSize: tokens.fontSizeHero800,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorBrandForeground1,
  },
  details: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
  },
  row: {
    display: "flex",
    gap: tokens.spacingHorizontalM,
    alignItems: "center",
  },
});

const EMOJI_MAP: Record<string, string> = {
  Electronics: "💻",
  Clothing: "👕",
  Food: "🍎",
  Books: "📚",
  Home: "🏠",
};

export function ProductDetail() {
  const styles = useStyles();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: product, loading, error, refetch } = useProduct(id);

  if (loading) return <LoadingSpinner label="Loading product..." />;
  if (error) return <ErrorBanner message={error} onRetry={refetch} />;
  if (!product) return <ErrorBanner message="Product not found" />;

  return (
    <div className={styles.page}>
      <Button
        className={styles.backButton}
        appearance="subtle"
        icon={<ArrowLeftRegular />}
        onClick={() => navigate("/products")}
      >
        Back to Catalog
      </Button>

      <Card className={styles.card}>
        <div className={styles.preview}>
          {EMOJI_MAP[product.category] ?? "📦"}
        </div>

        <div className={styles.header}>
          <div>
            <Text as="h2" size={700} weight="bold">
              {product.name}
            </Text>
            <div className={styles.row}>
              <Badge appearance="outline">{product.category}</Badge>
              <Badge
                color={product.stock > 0 ? "success" : "danger"}
                appearance="filled"
              >
                {product.stock > 0
                  ? `${product.stock} in stock`
                  : "Out of stock"}
              </Badge>
            </div>
          </div>
          <Text className={styles.price}>${product.price.toFixed(2)}</Text>
        </div>

        <Divider style={{ margin: `${tokens.spacingVerticalM} 0` }} />

        <div className={styles.details}>
          <Text size={400}>{product.description}</Text>
          <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
            Product ID: {product.id}
          </Text>
        </div>

        <Divider style={{ margin: `${tokens.spacingVerticalM} 0` }} />

        <Button
          appearance="primary"
          icon={<CartRegular />}
          disabled={product.stock <= 0}
          onClick={() =>
            navigate("/orders/create", {
              state: { preselectedProduct: product },
            })
          }
        >
          Add to Order
        </Button>
      </Card>
    </div>
  );
}

import { Outlet, NavLink, useLocation } from "react-router-dom";
import {
  FluentProvider,
  webLightTheme,
  Text,
  Badge,
  makeStyles,
  tokens,
  Tooltip,
} from "@fluentui/react-components";
import {
  BoxRegular,
  CartRegular,
  ClipboardTaskListLtrRegular,
  HeartPulseRegular,
} from "@fluentui/react-icons";
import { useHealth } from "./hooks/useHealth";
import { ErrorBoundary } from "./components/ErrorBoundary";

const useStyles = makeStyles({
  root: {
    display: "flex",
    flexDirection: "column",
    minHeight: "100vh",
    backgroundColor: tokens.colorNeutralBackground2,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalXL}`,
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
    boxShadow: tokens.shadow4,
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
  },
  nav: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    padding: `0 ${tokens.spacingHorizontalXL}`,
    backgroundColor: tokens.colorNeutralBackground1,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  navLink: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalM}`,
    textDecoration: "none",
    color: tokens.colorNeutralForeground2,
    borderBottom: "2px solid transparent",
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    transitionDuration: tokens.durationFast,
    ":hover": {
      color: tokens.colorBrandForeground1,
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  navLinkActive: {
    color: tokens.colorBrandForeground1,
    borderBottomColor: tokens.colorBrandForeground1,
  },
  main: {
    flex: 1,
    padding: tokens.spacingHorizontalXL,
    maxWidth: "1200px",
    width: "100%",
    margin: "0 auto",
    boxSizing: "border-box",
  },
});

function HealthIndicator() {
  const { data, error } = useHealth();

  if (error) {
    return (
      <Tooltip content={`Backend: ${error}`} relationship="label">
        <Badge color="danger" appearance="filled">
          Unhealthy
        </Badge>
      </Tooltip>
    );
  }

  if (!data) return null;

  const colorMap = {
    healthy: "success" as const,
    degraded: "warning" as const,
    unhealthy: "danger" as const,
  };

  return (
    <Tooltip
      content={`Backend: ${data.status} | DB: ${data.checks.database} | Cache: ${data.checks.cache}`}
      relationship="label"
    >
      <Badge color={colorMap[data.status]} appearance="filled">
        {data.status === "healthy" ? "Healthy" : data.status === "degraded" ? "Degraded" : "Unhealthy"}
      </Badge>
    </Tooltip>
  );
}

function AppShell() {
  const styles = useStyles();
  const location = useLocation();

  const navItems = [
    { to: "/products", label: "Products", icon: <BoxRegular /> },
    { to: "/orders", label: "Orders", icon: <CartRegular /> },
    { to: "/inventory", label: "Inventory", icon: <ClipboardTaskListLtrRegular /> },
  ];

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <HeartPulseRegular style={{ fontSize: "24px" }} />
          <Text size={600} weight="bold" style={{ color: "inherit" }}>
            SRE Order Tracker
          </Text>
        </div>
        <HealthIndicator />
      </header>

      <nav className={styles.nav}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `${styles.navLink} ${isActive || location.pathname.startsWith(item.to) ? styles.navLinkActive : ""}`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      <main className={styles.main}>
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <FluentProvider theme={webLightTheme}>
      <AppShell />
    </FluentProvider>
  );
}

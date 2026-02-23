import {
  Card,
  CardHeader,
  Text,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import type { ReactNode } from "react";

const useStyles = makeStyles({
  card: {
    minWidth: "180px",
    flex: "1 1 180px",
  },
  value: {
    fontSize: tokens.fontSizeHero800,
    fontWeight: tokens.fontWeightBold,
    lineHeight: tokens.lineHeightHero800,
  },
  description: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
  iconWrapper: {
    display: "flex",
    alignItems: "center",
  },
});

interface MetricCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: ReactNode;
}

export function MetricCard({ title, value, description, icon }: MetricCardProps) {
  const styles = useStyles();
  return (
    <Card className={styles.card}>
      <CardHeader
        header={<Text weight="semibold">{title}</Text>}
        action={icon ? <div className={styles.iconWrapper}>{icon}</div> : undefined}
      />
      <Text className={styles.value}>{value}</Text>
      {description && (
        <Text className={styles.description}>{description}</Text>
      )}
    </Card>
  );
}

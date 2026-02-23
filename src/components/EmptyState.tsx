import {
  Card,
  CardHeader,
  Text,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import { InfoRegular } from "@fluentui/react-icons";
import type { ReactNode } from "react";

const useStyles = makeStyles({
  card: {
    width: "100%",
    padding: tokens.spacingVerticalL,
  },
  emptyBody: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingVerticalXXL,
    color: tokens.colorNeutralForeground3,
  },
  icon: {
    fontSize: "48px",
    color: tokens.colorNeutralForeground4,
  },
});

interface EmptyStateProps {
  title: string;
  message: string;
  action?: ReactNode;
}

export function EmptyState({ title, message, action }: EmptyStateProps) {
  const styles = useStyles();
  return (
    <Card className={styles.card}>
      <div className={styles.emptyBody}>
        <InfoRegular className={styles.icon} />
        <CardHeader header={<Text weight="semibold" size={500}>{title}</Text>} />
        <Text align="center">{message}</Text>
        {action}
      </div>
    </Card>
  );
}

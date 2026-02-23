import {
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  MessageBarActions,
  Button,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import { DismissRegular } from "@fluentui/react-icons";

const useStyles = makeStyles({
  container: {
    marginBottom: tokens.spacingVerticalM,
  },
});

interface ErrorBannerProps {
  title?: string;
  message: string;
  onDismiss?: () => void;
  onRetry?: () => void;
}

export function ErrorBanner({
  title = "Error",
  message,
  onDismiss,
  onRetry,
}: ErrorBannerProps) {
  const styles = useStyles();
  return (
    <div className={styles.container}>
      <MessageBar intent="error">
        <MessageBarBody>
          <MessageBarTitle>{title}</MessageBarTitle>
          {message}
        </MessageBarBody>
        <MessageBarActions
          containerAction={
            onDismiss ? (
              <Button
                aria-label="dismiss"
                appearance="transparent"
                icon={<DismissRegular />}
                onClick={onDismiss}
              />
            ) : undefined
          }
        >
          {onRetry && (
            <Button appearance="transparent" onClick={onRetry}>
              Retry
            </Button>
          )}
        </MessageBarActions>
      </MessageBar>
    </div>
  );
}

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { Typography } from './Typography';
import { Card } from './Card';
import { Button } from './Button';
import { useTheme } from '../../providers/ThemeProvider';
import { analytics } from '../../services/analytics';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  title?: string;
  description?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

function ErrorFallbackCard({
  title = 'Oops! Something broke.',
  description = "We've logged the issue and are looking into it.",
  onReset,
}: {
  title?: string;
  description?: string;
  onReset: () => void;
}) {
  const theme = useTheme();

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <Card variant="outlined" padding={24} style={styles.card}>
        <Typography
          variant="h2"
          weight="bold"
          color="danger"
          align="center"
          style={styles.title}
        >
          {title}
        </Typography>
        <Typography
          variant="body"
          color="textSecondary"
          align="center"
          style={styles.subtitle}
        >
          {description}
        </Typography>
        <Button
          title="Try Again"
          onPress={onReset}
          size="md"
          fullWidth
          testID="error-boundary-retry"
        />
      </Card>
    </View>
  );
}

export class ErrorBoundary extends Component<Props, State> {
  public override state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
    analytics.logError(error.message, errorInfo.componentStack);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  public override render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <ErrorFallbackCard
          title={this.props.title}
          description={this.props.description}
          onReset={this.handleReset}
        />
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 24,
  },
});

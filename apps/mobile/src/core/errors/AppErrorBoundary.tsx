import React, {
  Component,
  type ErrorInfo,
  type PropsWithChildren,
  type ReactNode,
} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { AppBackground, Screen } from '@tripsplit/design-system';

type State = Readonly<{
  error: Error | null;
  errorInfo?: ErrorInfo | null;
}>;

export class AppErrorBoundary extends Component<PropsWithChildren, State> {
  public override state: State = { error: null, errorInfo: null };

  public static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('CRASH_CAUGHT_MSG:', error?.name, error?.message);
    console.error('CRASH_CAUGHT_STACK:', error?.stack);
    console.error('CRASH_COMPONENT_STACK:', errorInfo?.componentStack);
    console.error(error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleRetry = () => {
    this.setState({ error: null, errorInfo: null });
  };

  public override render(): ReactNode {
    if (this.state.error !== null) {
      const errorMsg =
        this.state.error?.message ||
        (typeof this.state.error === 'string'
          ? this.state.error
          : 'Unexpected application exception occurred.');

      return (
        <AppBackground>
          <Screen>
            <View style={styles.errorContainer}>
              <View style={styles.iconCircle}>
                <Text style={styles.iconText}>⚠️</Text>
              </View>

              <Text style={styles.titleText}>Something went wrong</Text>
              <Text style={styles.subtitleText}>
                The app encountered a runtime issue. You can retry to continue
                seamlessly or restart if needed.
              </Text>

              {/* Error Detail Card */}
              <View style={styles.errorDetailCard}>
                <Text style={styles.errorLabel}>ERROR DETAILS</Text>
                <ScrollView
                  style={styles.errorScroll}
                  showsVerticalScrollIndicator={true}
                >
                  <Text style={styles.errorBodyText} numberOfLines={6}>
                    {errorMsg}
                  </Text>
                </ScrollView>
              </View>

              {/* Action Buttons */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={this.handleRetry}
                style={styles.retryButton}
              >
                <Text style={styles.retryButtonText}>Try Again</Text>
              </TouchableOpacity>
            </View>
          </Screen>
        </AppBackground>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  iconText: {
    fontSize: 32,
  },
  titleText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitleText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  errorDetailCard: {
    width: '100%',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 14,
    marginBottom: 24,
  },
  errorLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  errorScroll: {
    maxHeight: 120,
  },
  errorBodyText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#F87171',
    lineHeight: 18,
  },
  retryButton: {
    width: '100%',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

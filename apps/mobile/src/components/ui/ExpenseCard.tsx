import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../providers/ThemeProvider';
import AppIcon from '../common/AppIcon';
import { GlassCard } from './GlassCard';
import { haptics } from '../../utils/haptics';
import { formatDistanceToNow, isValid } from 'date-fns';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ExpenseSplit {
  userId: string;
  displayName: string;
  amountLocal: number;
  isPaid: boolean;
  user?: {
    userId: string;
    displayName: string;
    photoURL?: string;
  };
}

export interface ExpenseCardProps {
  expense: {
    _id: string;
    title: string;
    category: string;
    amountLocal: number;
    localCurrency: string;
    date: string;
    paidByName: string;
    paidBy: string;
    splitMethod: string;
    isSettled: boolean;
    tripId?: { _id: string; title: string };
    tripName?: string;
    payer?: { userId: string; displayName: string; photoURL?: string };
    yourShare?: { amountLocal: number; amountBase?: number; isPaid: boolean };
    splits: ExpenseSplit[];
    currentUserId?: string;
    syncStatus?: 'SYNCED' | 'PENDING' | 'SYNCING' | 'FAILED' | 'CONFLICT';
  };
  onPress: () => void;
  isSelected?: boolean;
}

export const ExpenseCard = React.memo(function ExpenseCard({
  expense,
  onPress,
  isSelected,
}: ExpenseCardProps) {
  const theme = useTheme();
  const scale = useSharedValue(1);

  // Dynamic category mapping with proper LinearGradient tuple typing
  const categoryConfig = useMemo(() => {
    const key = (expense.category || 'other').toLowerCase();

    type CategoryItem = {
      icon: string;
      color: string;
      bg: string;
      gradient: readonly [string, string, ...string[]];
    };

    const configs: Record<string, CategoryItem> = {
      food: {
        icon: 'coffee',
        color: theme.colors.danger,
        bg: theme.colors.dangerBg,
        gradient: theme.gradients.danger,
      },
      transport: {
        icon: 'map',
        color: theme.colors.info,
        bg: theme.colors.infoBg,
        gradient: theme.gradients.info,
      },
      stay: {
        icon: 'home',
        color: theme.colors.purple,
        bg: 'rgba(139, 92, 246, 0.12)',
        gradient: ['#A78BFA', '#8B5CF6'],
      },
      accommodation: {
        icon: 'home',
        color: theme.colors.purple,
        bg: 'rgba(139, 92, 246, 0.12)',
        gradient: ['#A78BFA', '#8B5CF6'],
      },
      activities: {
        icon: 'zap',
        color: theme.colors.warning,
        bg: theme.colors.warningBg,
        gradient: theme.gradients.warning,
      },
      activity: {
        icon: 'zap',
        color: theme.colors.warning,
        bg: theme.colors.warningBg,
        gradient: theme.gradients.warning,
      },
      shopping: {
        icon: 'shopping-bag',
        color: theme.colors.success,
        bg: theme.colors.successBg,
        gradient: theme.gradients.success,
      },
      bills: {
        icon: 'file-text',
        color: '#6366F1',
        bg: 'rgba(99, 102, 241, 0.12)',
        gradient: ['#818CF8', '#6366F1'],
      },
      health: {
        icon: 'heart',
        color: theme.colors.danger,
        bg: theme.colors.dangerBg,
        gradient: theme.gradients.danger,
      },
      entertainment: {
        icon: 'film',
        color: '#EC4899',
        bg: 'rgba(236, 72, 153, 0.12)',
        gradient: ['#F472B6', '#DB2777'],
      },
      other: {
        icon: 'tag',
        color: theme.colors.secondary,
        bg: theme.colors.secondaryBg,
        gradient: theme.gradients.secondary,
      },
    };

    return configs[key] || configs.other;
  }, [expense.category, theme]);

  const paidCount = useMemo(
    () => expense.splits?.filter(s => s.isPaid).length || 0,
    [expense.splits],
  );
  const totalSplits = expense.splits?.length || 0;
  const isFullySettled =
    expense.isSettled || (totalSplits > 0 && paidCount === totalSplits);

  const currencySymbol = useMemo(() => {
    switch (expense.localCurrency) {
      case 'INR':
        return '₹';
      case 'USD':
        return '$';
      case 'EUR':
        return '€';
      case 'GBP':
        return '£';
      default:
        return `${expense.localCurrency || '₹'} `;
    }
  }, [expense.localCurrency]);

  const tripLabel = expense.tripId?.title || expense.tripName || 'General';
  const payerFirstName = (
    expense.payer?.displayName ||
    expense.paidByName ||
    'User'
  ).split(' ')[0];

  const timeAgo = useMemo(() => {
    if (!expense.date) return '';
    try {
      const d = new Date(expense.date);
      if (isValid(d)) return formatDistanceToNow(d, { addSuffix: true });
    } catch {}
    return '';
  }, [expense.date]);

  const formattedTotal = useMemo(() => {
    const val = expense.amountLocal || 0;
    return val.toLocaleString('en-IN', {
      minimumFractionDigits: val % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    });
  }, [expense.amountLocal]);

  const formattedYourShare = useMemo(() => {
    if (!expense.yourShare) return null;
    const val = expense.yourShare.amountLocal || 0;
    return val.toLocaleString('en-IN', {
      minimumFractionDigits: val % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    });
  }, [expense.yourShare]);

  const handlePressIn = () => {
    scale.value = withSpring(0.975, theme.animation.easing.spring);
    haptics.light();
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, theme.animation.easing.spring);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const statusColors = useMemo(() => {
    if (isFullySettled) {
      return {
        bg: theme.colors.successBg,
        border: theme.colors.successBorder,
        text: theme.colors.success,
      };
    }
    return {
      bg: theme.colors.warningBg,
      border: theme.colors.borderDefault,
      text: theme.colors.warning,
    };
  }, [isFullySettled, theme]);

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.pressableWrap,
        animatedStyle,
        Platform.OS === 'web' && (styles.webHoverable as any),
      ]}
    >
      <GlassCard
        intensity={theme.isDark ? 18 : 30}
        style={[
          styles.card,
          {
            borderRadius: theme.borderRadius.xl,
            borderColor: isSelected
              ? theme.colors.secondary
              : theme.isDark
                ? 'rgba(255, 255, 255, 0.08)'
                : 'rgba(0, 0, 0, 0.06)',
          },
          isSelected && { borderWidth: 1.5 },
        ]}
      >
        {/* Category Gradient Top Line */}
        <LinearGradient
          colors={categoryConfig.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.accentLine}
        />

        <View style={styles.innerContent}>
          {/* Category Icon Aura */}
          <View
            style={[styles.iconAura, { backgroundColor: categoryConfig.bg }]}
          >
            <AppIcon
              name={categoryConfig.icon as any}
              size={18}
              color={categoryConfig.color}
            />
          </View>

          {/* Middle: Title & Meta Info */}
          <View style={styles.middleCol}>
            <Text
              style={[
                styles.title,
                {
                  color: theme.colors.textPrimary,
                  fontSize: theme.typography.fontSize.sm,
                  fontWeight: theme.typography.fontWeight.bold,
                },
              ]}
              numberOfLines={1}
            >
              {expense.title || 'Untitled Expense'}
            </Text>

            <Text
              style={[
                styles.metaText,
                {
                  color: theme.colors.textSecondary,
                  fontSize: theme.typography.fontSize.xs - 1,
                },
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {[
                tripLabel,
                payerFirstName ? `Paid by ${payerFirstName}` : '',
                timeAgo,
              ]
                .filter(Boolean)
                .join(' • ')}
            </Text>
          </View>

          {/* Right: Amounts & Status Badge */}
          <View style={styles.rightCol}>
            <View style={styles.amountContainer}>
              <Text
                style={[
                  styles.amountText,
                  {
                    color: theme.colors.textPrimary,
                    fontSize: theme.typography.fontSize.base,
                    fontWeight: theme.typography.fontWeight.extrabold,
                  },
                ]}
              >
                {currencySymbol}
                {formattedTotal}
              </Text>

              {formattedYourShare && (
                <Text
                  style={[
                    styles.yourShareText,
                    {
                      color: theme.colors.textTertiary,
                      fontSize: theme.typography.fontSize.xs - 1,
                    },
                  ]}
                >
                  Your share: {currencySymbol}
                  {formattedYourShare}
                </Text>
              )}
            </View>

            <View style={styles.badgeRow}>
              {expense.syncStatus === 'PENDING' && (
                <View
                  style={{ marginRight: 4 }}
                  accessibilityLabel="Pending sync"
                >
                  <AppIcon
                    name="clock"
                    size={11}
                    color={theme.colors.warning}
                  />
                </View>
              )}
              {expense.syncStatus === 'SYNCING' && (
                <View style={{ marginRight: 4 }} accessibilityLabel="Syncing">
                  <AppIcon
                    name="refresh-cw"
                    size={11}
                    color={theme.colors.info}
                  />
                </View>
              )}
              {expense.syncStatus === 'CONFLICT' && (
                <View
                  style={{ marginRight: 4 }}
                  accessibilityLabel="Sync conflict"
                >
                  <AppIcon
                    name="alert-circle"
                    size={11}
                    color={theme.colors.danger}
                  />
                </View>
              )}
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: statusColors.bg,
                    borderColor: statusColors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: statusColors.text },
                  ]}
                />
                <Text
                  style={[
                    styles.statusText,
                    {
                      color: statusColors.text,
                      fontSize: 10,
                      fontWeight: theme.typography.fontWeight.bold,
                    },
                  ]}
                >
                  {isFullySettled
                    ? 'Settled'
                    : totalSplits > 0
                      ? `${paidCount}/${totalSplits} Paid`
                      : 'Pending'}
                </Text>
              </View>

              <AppIcon
                name="chevron-right"
                size={12}
                color={theme.colors.textTertiary}
              />
            </View>
          </View>
        </View>
      </GlassCard>
    </AnimatedPressable>
  );
});

const styles = StyleSheet.create({
  pressableWrap: {
    marginVertical: 5,
    borderRadius: 16,
  },
  webHoverable: {
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'transform 0.15s ease-in-out',
      } as any,
      default: {},
    }),
  },
  card: {
    overflow: 'hidden',
    borderWidth: 1,
    padding: 0,
  },
  accentLine: {
    height: 3,
    width: '100%',
  },
  innerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
  },
  iconAura: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  middleCol: {
    flex: 1,
    justifyContent: 'center',
    gap: 3,
    minWidth: 0,
    overflow: 'hidden',
  },
  title: {
    letterSpacing: -0.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'nowrap',
    gap: 4,
  },
  metaText: {
    fontWeight: '500',
  },
  metaDot: {
    fontSize: 8,
  },
  rightCol: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 4,
    flexShrink: 0,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amountText: {
    letterSpacing: -0.3,
  },
  yourShareText: {
    fontWeight: '500',
    marginTop: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 0.8,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  statusText: {
    letterSpacing: -0.1,
  },
});

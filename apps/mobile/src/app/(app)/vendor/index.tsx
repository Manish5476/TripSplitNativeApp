import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTheme } from '../../../providers/ThemeProvider';
import { Typography } from '../../../components/ui/Typography';
import { GlassCard } from '../../../components/ui/GlassCard';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { GlobalBackground } from '../../../components/ui/GlobalBackground';
import { EmptyState } from '../../../components/ui/EmptyState';
import AppIcon from '../../../components/common/AppIcon';
import {
  useVendorBusinesses,
  useVendorProfile,
  useActivateBusinessMode,
  useVendorSession,
} from '../../../hooks/useLocal';
import { useAuthStore } from '../../../stores/auth.store';

const getCategoryMeta = (cat?: string, primaryColor: string = '#6366F1') => {
  const c = (cat || '').toUpperCase();
  switch (c) {
    case 'HOTEL':
      return {
        icon: 'hotel',
        label: 'Hotel',
        color: '#8B5CF6',
        bg: 'rgba(139, 92, 246, 0.14)',
      };
    case 'RESORT':
      return {
        icon: 'umbrella-beach',
        label: 'Resort',
        color: '#8B5CF6',
        bg: 'rgba(139, 92, 246, 0.14)',
      };
    case 'HOMESTAY':
      return {
        icon: 'home',
        label: 'Homestay',
        color: '#8B5CF6',
        bg: 'rgba(139, 92, 246, 0.14)',
      };
    case 'HOSTEL':
      return {
        icon: 'bed',
        label: 'Hostel',
        color: '#8B5CF6',
        bg: 'rgba(139, 92, 246, 0.14)',
      };
    case 'STAY':
      return {
        icon: 'hotel',
        label: 'Stay / Accommodation',
        color: '#8B5CF6',
        bg: 'rgba(139, 92, 246, 0.14)',
      };
    case 'RESTAURANT':
      return {
        icon: 'utensils',
        label: 'Restaurant',
        color: '#10B981',
        bg: 'rgba(16, 185, 129, 0.14)',
      };
    case 'CAFE':
      return {
        icon: 'coffee',
        label: 'Café',
        color: '#10B981',
        bg: 'rgba(16, 185, 129, 0.14)',
      };
    case 'BAKERY':
      return {
        icon: 'bread-slice',
        label: 'Bakery',
        color: '#10B981',
        bg: 'rgba(16, 185, 129, 0.14)',
      };
    case 'DINING':
      return {
        icon: 'utensils',
        label: 'Dining / Food',
        color: '#10B981',
        bg: 'rgba(16, 185, 129, 0.14)',
      };
    case 'CAB':
    case 'TAXI':
      return {
        icon: 'taxi',
        label: 'Cab / Taxi',
        color: '#3B82F6',
        bg: 'rgba(59, 130, 246, 0.14)',
      };
    case 'TRANSPORT':
      return {
        icon: 'car',
        label: 'Transport',
        color: '#3B82F6',
        bg: 'rgba(59, 130, 246, 0.14)',
      };
    case 'BIKE_RENTAL':
      return {
        icon: 'motorcycle',
        label: 'Bike Rental',
        color: '#F59E0B',
        bg: 'rgba(245, 158, 11, 0.14)',
      };
    case 'CAR_RENTAL':
      return {
        icon: 'car',
        label: 'Car Rental',
        color: '#F59E0B',
        bg: 'rgba(245, 158, 11, 0.14)',
      };
    case 'RENTAL':
      return {
        icon: 'key',
        label: 'Rental',
        color: '#F59E0B',
        bg: 'rgba(245, 158, 11, 0.14)',
      };
    case 'TOUR_GUIDE':
      return {
        icon: 'user-check',
        label: 'Tour Guide',
        color: '#EC4899',
        bg: 'rgba(236, 72, 153, 0.14)',
      };
    case 'TOUR_OPERATOR':
      return {
        icon: 'map',
        label: 'Tour Operator',
        color: '#EC4899',
        bg: 'rgba(236, 72, 153, 0.14)',
      };
    case 'ACTIVITY_PROVIDER':
    case 'ACTIVITY':
      return {
        icon: 'compass',
        label: 'Activity Provider',
        color: '#EC4899',
        bg: 'rgba(236, 72, 153, 0.14)',
      };
    case 'SHOP':
    case 'SHOPPING':
      return {
        icon: 'shopping-bag',
        label: 'Shop / Store',
        color: '#F97316',
        bg: 'rgba(249, 115, 22, 0.14)',
      };
    case 'TRAVEL_AGENT':
      return {
        icon: 'plane',
        label: 'Travel Agent',
        color: '#06B6D4',
        bg: 'rgba(6, 182, 212, 0.14)',
      };
    case 'PHOTOGRAPHER':
      return {
        icon: 'camera',
        label: 'Photographer',
        color: '#84CC16',
        bg: 'rgba(132, 204, 22, 0.14)',
      };
    default:
      return {
        icon: 'store',
        label: cat
          ? cat.charAt(0).toUpperCase() + cat.slice(1).replace(/_/g, ' ')
          : 'Local Business',
        color: primaryColor,
        bg: 'rgba(99, 102, 241, 0.14)',
      };
  }
};

export default function VendorDashboardScreen() {
  const theme = useTheme();
  const styles = getStyles(theme);
  const insets = useSafeAreaInsets();
  const user = useAuthStore(s => s.user);

  const {
    data: sessionData,
    isLoading: isSessionLoading,
    refetch: refetchSession,
  } = useVendorSession();
  const hasVendor = !!(sessionData?.hasVendorAccount && sessionData?.vendor);
  const profile = sessionData?.vendor;
  const {
    data: businesses = [],
    isLoading: isBizLoading,
    refetch: refetchBiz,
  } = useVendorBusinesses(hasVendor);
  const activateBusinessMode = useActivateBusinessMode();

  const isLoading = isSessionLoading || (hasVendor && isBizLoading);

  const handleActivate = async () => {
    try {
      await activateBusinessMode.mutateAsync(user?.phoneNumber);
      await refetchSession();
      if (refetchBiz) refetchBiz();
    } catch (e: any) {
      console.error('Failed to activate business mode', e);
      const isUnavailable =
        e?.message?.toLowerCase().includes('unavailable') ||
        e?.statusCode === 500;
      const msg = isUnavailable
        ? 'The merchant database service is starting up on the cloud server. Please retry in a moment.'
        : e?.message || 'Could not activate Business Mode. Please try again.';
      Alert.alert('Business Activation', msg);
    }
  };

  return (
    <GlobalBackground>
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + (Platform.OS === 'web' ? 16 : 8) },
        ]}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <AppIcon
              name="arrow-left"
              size={20}
              color={theme.colors.textPrimary}
            />
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Typography
              variant="h2"
              weight="bold"
              style={{ color: theme.colors.textPrimary }}
            >
              Business Hub
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary }}
            >
              Manage your local listings, bookings & growth
            </Typography>
          </View>
          <TouchableOpacity
            onPress={() => router.replace('/(app)/(tabs)' as any)}
            style={[
              styles.switchModeBtn,
              { borderColor: theme.colors.borderLight },
            ]}
          >
            <Typography
              variant="caption"
              weight="semibold"
              style={{ color: theme.colors.primary }}
            >
              🏖️ Traveler
            </Typography>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={[
            styles.scrollBody,
            { paddingBottom: insets.bottom + 40 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={() => {
                refetchSession();
                if (hasVendor) refetchBiz();
              }}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {/* If user hasn't activated Business Mode yet */}
          {!hasVendor && !isSessionLoading ? (
            <GlassCard
              variant="prominent"
              padding="lg"
              style={styles.activationCard}
            >
              <View style={styles.activationHeader}>
                <View
                  style={[
                    styles.activationIconBox,
                    { backgroundColor: theme.colors.primary + '20' },
                  ]}
                >
                  <AppIcon
                    name="store"
                    size={32}
                    color={theme.colors.primary}
                  />
                </View>
                <Typography
                  variant="h2"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary, marginTop: 12 }}
                >
                  Turn on Business Mode
                </Typography>
                <Typography
                  variant="body"
                  style={{
                    color: theme.colors.textSecondary,
                    textAlign: 'center',
                    marginTop: 6,
                  }}
                >
                  List your homestay, hotel, rental, cafe, or experience on
                  Wakeru and connect directly with travelers.
                </Typography>
              </View>

              <View style={styles.perksList}>
                <View style={styles.perkRow}>
                  <AppIcon
                    name="check-circle"
                    size={18}
                    color={theme.colors.success}
                  />
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
                  >
                    Zero setup fee • Keep 100% direct traveler revenue
                  </Typography>
                </View>
                <View style={styles.perkRow}>
                  <AppIcon
                    name="check-circle"
                    size={18}
                    color={theme.colors.success}
                  />
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
                  >
                    Direct WhatsApp & phone leads without intermediaries
                  </Typography>
                </View>
                <View style={styles.perkRow}>
                  <AppIcon
                    name="check-circle"
                    size={18}
                    color={theme.colors.success}
                  />
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
                  >
                    Seamless 1-tap switch inside your existing TripSplit account
                  </Typography>
                </View>
              </View>

              <View
                style={[
                  styles.userBadge,
                  { backgroundColor: theme.colors.elevated },
                ]}
              >
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary }}
                >
                  Activating as:{' '}
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary }}
                  >
                    {user?.displayName || 'Traveler'} (
                    {user?.email || 'Your account'})
                  </Typography>
                </Typography>
              </View>

              <Button
                title={
                  activateBusinessMode.isPending
                    ? 'Activating...'
                    : 'Activate Business Mode (1-Tap)'
                }
                onPress={handleActivate}
                variant="primary"
                loading={activateBusinessMode.isPending}
                style={{ marginTop: 16 }}
              />
            </GlassCard>
          ) : (
            <>
              {/* Vendor Status Card */}
              <GlassCard
                variant="prominent"
                padding="md"
                style={styles.profileCard}
              >
                <View style={styles.profileRow}>
                  <View
                    style={[
                      styles.avatarBox,
                      {
                        backgroundColor: theme.colors.primary + '18',
                        borderColor: theme.colors.primary + '35',
                      },
                    ]}
                  >
                    <AppIcon
                      name="store"
                      size={22}
                      color={theme.colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: theme.spacing[3] }}>
                    <View
                      style={{ flexDirection: 'row', alignItems: 'center' }}
                    >
                      <Typography
                        variant="body"
                        weight="bold"
                        style={{ color: theme.colors.textPrimary }}
                      >
                        {profile?.name ||
                          user?.displayName ||
                          'Local Merchant Partner'}
                      </Typography>
                      <AppIcon
                        name="check-circle"
                        size={14}
                        color={theme.colors.success}
                        style={{ marginLeft: 5 }}
                      />
                    </View>
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        marginTop: 2,
                      }}
                    >
                      {profile?.email || user?.email || 'vendor@wakeru.local'}
                    </Typography>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginTop: 4,
                      }}
                    >
                      <View
                        style={[
                          styles.partnerPill,
                          { backgroundColor: theme.colors.primary + '14' },
                        ]}
                      >
                        <Typography
                          variant="caption"
                          weight="bold"
                          style={{ color: theme.colors.primary, fontSize: 10 }}
                        >
                          WAKERU LOCAL PARTNER
                        </Typography>
                      </View>
                    </View>
                  </View>
                  <Badge
                    label={profile?.status || 'ACTIVE'}
                    variant="verified"
                  />
                </View>
              </GlassCard>

              {/* Quick Stats Grid */}
              <View style={styles.statsGrid}>
                <GlassCard
                  variant="subtle"
                  padding="none"
                  style={styles.statBox}
                >
                  <View style={styles.statInner}>
                    <View
                      style={[
                        styles.statIconBox,
                        { backgroundColor: theme.colors.primary + '18' },
                      ]}
                    >
                      <AppIcon
                        name="store"
                        size={17}
                        color={theme.colors.primary}
                      />
                    </View>
                    <Typography
                      variant="h2"
                      weight="bold"
                      style={{
                        color: theme.colors.textPrimary,
                        marginTop: theme.spacing[1],
                      }}
                    >
                      {businesses.length}
                    </Typography>
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        marginTop: 2,
                      }}
                    >
                      Total Shops
                    </Typography>
                  </View>
                </GlassCard>

                <GlassCard
                  variant="subtle"
                  padding="none"
                  style={styles.statBox}
                >
                  <View style={styles.statInner}>
                    <View
                      style={[
                        styles.statIconBox,
                        { backgroundColor: theme.colors.success + '18' },
                      ]}
                    >
                      <AppIcon
                        name="shield-check"
                        size={17}
                        color={theme.colors.success}
                      />
                    </View>
                    <Typography
                      variant="h2"
                      weight="bold"
                      style={{
                        color: theme.colors.success,
                        marginTop: theme.spacing[1],
                      }}
                    >
                      {
                        businesses.filter(
                          (b: any) =>
                            b.verificationStatus?.toUpperCase() === 'VERIFIED',
                        ).length
                      }
                    </Typography>
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        marginTop: 2,
                      }}
                    >
                      Verified
                    </Typography>
                  </View>
                </GlassCard>

                <GlassCard
                  variant="subtle"
                  padding="none"
                  style={styles.statBox}
                >
                  <View style={styles.statInner}>
                    <View
                      style={[
                        styles.statIconBox,
                        { backgroundColor: theme.colors.warning + '18' },
                      ]}
                    >
                      <AppIcon
                        name="clock"
                        size={17}
                        color={theme.colors.warning}
                      />
                    </View>
                    <Typography
                      variant="h2"
                      weight="bold"
                      style={{
                        color: theme.colors.warning,
                        marginTop: theme.spacing[1],
                      }}
                    >
                      {
                        businesses.filter(
                          (b: any) =>
                            b.verificationStatus?.toUpperCase() === 'PENDING',
                        ).length
                      }
                    </Typography>
                    <Typography
                      variant="caption"
                      style={{
                        color: theme.colors.textSecondary,
                        marginTop: 2,
                      }}
                    >
                      Pending
                    </Typography>
                  </View>
                </GlassCard>
              </View>

              {/* Quick Actions Bar */}
              <View style={styles.quickActionsRow}>
                <TouchableOpacity
                  onPress={() =>
                    router.push('/(app)/vendor/business/create' as any)
                  }
                  activeOpacity={0.8}
                  style={[
                    styles.quickActionBtn,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.borderLight,
                    },
                  ]}
                >
                  <AppIcon
                    name="plus-circle"
                    size={15}
                    color={theme.colors.primary}
                  />
                  <Typography
                    variant="caption"
                    weight="semibold"
                    style={{
                      color: theme.colors.textPrimary,
                      marginLeft: 6,
                    }}
                  >
                    New Shop
                  </Typography>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => router.push('/(app)/bookings' as any)}
                  activeOpacity={0.8}
                  style={[
                    styles.quickActionBtn,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.borderLight,
                    },
                  ]}
                >
                  <AppIcon
                    name="calendar"
                    size={15}
                    color={theme.colors.success}
                  />
                  <Typography
                    variant="caption"
                    weight="semibold"
                    style={{
                      color: theme.colors.textPrimary,
                      marginLeft: 6,
                    }}
                  >
                    Bookings
                  </Typography>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => router.push('/(app)/explore' as any)}
                  activeOpacity={0.8}
                  style={[
                    styles.quickActionBtn,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.borderLight,
                    },
                  ]}
                >
                  <AppIcon
                    name="compass"
                    size={15}
                    color={theme.colors.warning}
                  />
                  <Typography
                    variant="caption"
                    weight="semibold"
                    style={{
                      color: theme.colors.textPrimary,
                      marginLeft: 6,
                    }}
                  >
                    Explore
                  </Typography>
                </TouchableOpacity>
              </View>

              {/* Managed Listings Section */}
              <View style={styles.sectionHeader}>
                <View>
                  <Typography
                    variant="body"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary }}
                  >
                    Your Businesses & Shops
                  </Typography>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textTertiary, marginTop: 2 }}
                  >
                    Multi-shop management & direct bookings
                  </Typography>
                </View>
                <TouchableOpacity
                  onPress={() =>
                    router.push('/(app)/vendor/business/create' as any)
                  }
                  activeOpacity={0.8}
                  style={[
                    styles.addBizBtn,
                    {
                      backgroundColor: theme.colors.primary,
                    },
                  ]}
                >
                  <AppIcon
                    name="plus"
                    size={13}
                    color={theme.colors.textInverse}
                  />
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={{ color: theme.colors.textInverse, marginLeft: 4 }}
                  >
                    Add Business
                  </Typography>
                </TouchableOpacity>
              </View>

              {businesses.length === 0 && !isLoading ? (
                <EmptyState
                  icon="store"
                  title="No businesses listed yet"
                  description="Register your hotel, rental, or activity to reach travelers on Wakeru."
                  actionLabel="Create Business Listing"
                  onAction={() =>
                    router.push('/(app)/vendor/business/create' as any)
                  }
                />
              ) : (
                businesses.map((b: any) => {
                  const isVerified =
                    b.verificationStatus?.toUpperCase() === 'VERIFIED';
                  const isRejected =
                    b.verificationStatus?.toUpperCase() === 'REJECTED';
                  const catMeta = getCategoryMeta(
                    b.category,
                    theme.colors.primary,
                  );

                  return (
                    <TouchableOpacity
                      key={b.id}
                      onPress={() =>
                        router.push(`/(app)/vendor/business/${b.id}` as any)
                      }
                      activeOpacity={0.88}
                      style={{ marginBottom: theme.spacing[3] }}
                    >
                      <GlassCard
                        variant="subtle"
                        padding="none"
                        style={styles.businessCard}
                      >
                        <View style={styles.cardPadding}>
                          {/* Top Meta Row */}
                          <View style={styles.rowBetween}>
                            <View
                              style={[
                                styles.categoryBadge,
                                { backgroundColor: catMeta.bg },
                              ]}
                            >
                              <AppIcon
                                name={catMeta.icon}
                                size={12}
                                color={catMeta.color}
                              />
                              <Typography
                                variant="caption"
                                weight="bold"
                                style={{
                                  color: catMeta.color,
                                  marginLeft: 5,
                                  fontSize: 11,
                                }}
                              >
                                {catMeta.label}
                              </Typography>
                            </View>
                            <Badge
                              label={
                                b.verificationStatus?.toUpperCase() || 'PENDING'
                              }
                              variant={
                                isVerified
                                  ? 'verified'
                                  : isRejected
                                    ? 'danger'
                                    : 'warning'
                              }
                            />
                          </View>

                          {/* Business Name & Details */}
                          <View style={{ marginTop: theme.spacing[2.5] }}>
                            <Typography
                              variant="h3"
                              weight="bold"
                              style={{ color: theme.colors.textPrimary }}
                            >
                              {b.businessName}
                            </Typography>

                            <View style={styles.locationRow}>
                              <AppIcon
                                name="map-pin"
                                size={13}
                                color={theme.colors.textSecondary}
                              />
                              <Typography
                                variant="caption"
                                style={{
                                  color: theme.colors.textSecondary,
                                  marginLeft: 4,
                                }}
                              >
                                {b.city || 'Location unset'}
                                {b.state ? `, ${b.state}` : ''}
                              </Typography>

                              {b.googleMapsUrl ? (
                                <View
                                  style={[
                                    styles.geoPill,
                                    {
                                      backgroundColor:
                                        theme.colors.primary + '14',
                                    },
                                  ]}
                                >
                                  <AppIcon
                                    name="map"
                                    size={10}
                                    color={theme.colors.primary}
                                  />
                                  <Typography
                                    variant="caption"
                                    weight="medium"
                                    style={{
                                      color: theme.colors.primary,
                                      fontSize: 10,
                                      marginLeft: 3,
                                    }}
                                  >
                                    Maps Linked
                                  </Typography>
                                </View>
                              ) : null}

                              {(b.latitude != null && b.latitude !== 0) ||
                              (b.longitude != null && b.longitude !== 0) ? (
                                <View
                                  style={[
                                    styles.geoPill,
                                    {
                                      backgroundColor:
                                        theme.colors.success + '14',
                                    },
                                  ]}
                                >
                                  <AppIcon
                                    name="navigation"
                                    size={10}
                                    color={theme.colors.success}
                                  />
                                  <Typography
                                    variant="caption"
                                    weight="medium"
                                    style={{
                                      color: theme.colors.success,
                                      fontSize: 10,
                                      marginLeft: 3,
                                    }}
                                  >
                                    GPS Pinned
                                  </Typography>
                                </View>
                              ) : null}
                            </View>

                            {b.description ? (
                              <Typography
                                variant="caption"
                                numberOfLines={2}
                                style={{
                                  color: theme.colors.textTertiary,
                                  marginTop: theme.spacing[1.5],
                                }}
                              >
                                {b.description}
                              </Typography>
                            ) : null}
                          </View>

                          {/* Footer Action Bar */}
                          <View
                            style={[
                              styles.cardFooter,
                              { borderTopColor: theme.colors.borderLight },
                            ]}
                          >
                            <View style={styles.actionPrompt}>
                              <Typography
                                variant="caption"
                                weight="bold"
                                style={{ color: theme.colors.primary }}
                              >
                                Manage Operations & Bookings
                              </Typography>
                              <AppIcon
                                name="arrow-right"
                                size={14}
                                color={theme.colors.primary}
                                style={{ marginLeft: 4 }}
                              />
                            </View>
                          </View>
                        </View>
                      </GlassCard>
                    </TouchableOpacity>
                  );
                })
              )}
            </>
          )}
        </ScrollView>
      </View>
    </GlobalBackground>
  );
}

const getStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing[4],
      marginBottom: theme.spacing[3],
    },
    backBtn: {
      padding: theme.spacing[1.5],
    },
    switchModeBtn: {
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[1.5],
      borderRadius: theme.borderRadius.full,
      borderWidth: 1,
    },
    content: {
      flex: 1,
    },
    scrollBody: {
      paddingHorizontal: theme.spacing[4],
    },
    activationCard: {
      borderRadius: theme.borderRadius['3xl'],
      marginTop: theme.spacing[2.5],
    },
    activationHeader: {
      alignItems: 'center',
    },
    activationIconBox: {
      width: 64,
      height: 64,
      borderRadius: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    perksList: {
      marginVertical: theme.spacing[4],
      gap: theme.spacing[2.5],
    },
    perkRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    userBadge: {
      padding: theme.spacing[2.5],
      borderRadius: theme.borderRadius.lg,
      alignItems: 'center',
      marginBottom: theme.spacing[2],
    },
    profileCard: {
      borderRadius: theme.borderRadius['2xl'],
      marginBottom: theme.spacing[3],
    },
    profileRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    avatarBox: {
      width: 48,
      height: 48,
      borderRadius: theme.borderRadius.xl,
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
    },
    partnerPill: {
      paddingHorizontal: theme.spacing[2],
      paddingVertical: 2,
      borderRadius: theme.borderRadius.sm,
    },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    statsGrid: {
      flexDirection: 'row',
      gap: theme.spacing[3],
      marginBottom: theme.spacing[4],
    },
    statBox: {
      flex: 1,
      borderRadius: theme.borderRadius.xl,
      overflow: 'hidden',
    },
    statInner: {
      alignItems: 'center',
      paddingVertical: theme.spacing[3],
      paddingHorizontal: theme.spacing[2],
    },
    statIconBox: {
      width: 36,
      height: 36,
      borderRadius: theme.borderRadius.lg,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 2,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing[3],
      marginTop: theme.spacing[1],
    },
    addBizBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing[3],
      paddingVertical: theme.spacing[1.5],
      borderRadius: theme.borderRadius.full,
    },
    businessCard: {
      borderRadius: theme.borderRadius['2xl'],
      overflow: 'hidden',
    },
    cardPadding: {
      padding: theme.spacing[4],
    },
    categoryBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing[2.5],
      paddingVertical: 3,
      borderRadius: theme.borderRadius.md,
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      marginTop: theme.spacing[1.5],
      gap: theme.spacing[1.5],
    },
    geoPill: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: theme.borderRadius.sm,
    },
    cardFooter: {
      marginTop: theme.spacing[3],
      paddingTop: theme.spacing[2.5],
      borderTopWidth: 1,
      flexDirection: 'row',
      justifyContent: 'flex-end',
      alignItems: 'center',
    },
    actionPrompt: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    quickActionsRow: {
      flexDirection: 'row',
      gap: theme.spacing[2.5],
      marginBottom: theme.spacing[4],
    },
    quickActionBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing[2.5],
      paddingHorizontal: theme.spacing[2],
      borderRadius: theme.borderRadius.xl,
      borderWidth: 1,
    },
  });

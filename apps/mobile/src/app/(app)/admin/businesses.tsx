import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTheme } from '../../../providers/ThemeProvider';
import { Typography } from '../../../components/ui/Typography';
import { Input } from '../../../components/ui/Input';
import { GlobalBackground } from '../../../components/ui/GlobalBackground';
import AppIcon from '../../../components/common/AppIcon';
import {
  useAdminBusinesses,
  useAdminMediaQueue,
  useAdminVendors,
  useVerifyBusiness,
  useReviewMedia,
  useSuspendVendor,
} from '../../../hooks/useLocal';
import { VendorProfile } from '../../../types/local.types';

// Modular Admin Components
import { AdminKpiBar } from './components/AdminKpiBar';
import { AdminTabBar, AdminTab } from './components/AdminTabBar';
import { BusinessAuditCard } from './components/BusinessAuditCard';
import { BusinessInspectModal } from './components/BusinessInspectModal';
import { VendorInspectModal } from './components/VendorInspectModal';
import { AdminRejectDialog } from './components/AdminRejectDialog';
import { MediaQueueView } from './components/MediaQueueView';
import { VendorsListView } from './components/VendorsListView';

type BusinessStatusFilter = 'ALL' | 'PENDING' | 'VERIFIED' | 'REJECTED';
type VendorStatusFilter = 'ALL' | 'ACTIVE' | 'SUSPENDED';

function normalizeStatus(status?: string): 'VERIFIED' | 'REJECTED' | 'PENDING' {
  const s = (status || '').toUpperCase();
  if (s === 'VERIFIED' || s === 'APPROVED') return 'VERIFIED';
  if (s === 'REJECTED' || s === 'REVOKED') return 'REJECTED';
  return 'PENDING';
}

export default function AdminPortalScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState<AdminTab>('VERIFY');
  const [searchQuery, setSearchQuery] = useState('');
  const [bizFilter, setBizFilter] = useState<BusinessStatusFilter>('ALL');
  const [vendorFilter, setVendorFilter] = useState<VendorStatusFilter>('ALL');

  const [selectedInspectBusinessId, setSelectedInspectBusinessId] = useState<
    string | null
  >(null);
  const [selectedInspectVendor, setSelectedInspectVendor] =
    useState<VendorProfile | null>(null);

  const [rejectDialogVisible, setRejectDialogVisible] = useState(false);
  const [rejectBusinessId, setRejectBusinessId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const [processingBizId, setProcessingBizId] = useState<string | null>(null);
  const [processingMediaId, setProcessingMediaId] = useState<string | null>(
    null,
  );
  const [processingVendorId, setProcessingVendorId] = useState<string | null>(
    null,
  );

  // Queries
  const {
    data: businesses = [],
    refetch: refetchBiz,
    isRefetching: isRefetchingBiz,
  } = useAdminBusinesses(1);

  const {
    data: mediaQueue = [],
    refetch: refetchMedia,
    isRefetching: isRefetchingMedia,
  } = useAdminMediaQueue();

  const {
    data: vendors = [],
    refetch: refetchVendors,
    isRefetching: isRefetchingVendors,
  } = useAdminVendors();

  // Mutations
  const verifyMutation = useVerifyBusiness();
  const reviewMediaMutation = useReviewMedia();
  const suspendVendorMutation = useSuspendVendor();

  // Vendor Lookup Map
  const vendorMap = useMemo(() => {
    const map: Record<string, VendorProfile> = {};
    vendors.forEach(v => {
      map[v.id] = v;
    });
    return map;
  }, [vendors]);

  // Executive Telemetry Counts
  const metrics = useMemo(() => {
    let pendingBiz = 0;
    let verifiedBiz = 0;
    let rejectedBiz = 0;

    businesses.forEach(b => {
      const st = normalizeStatus(b.verificationStatus);
      if (st === 'VERIFIED') verifiedBiz++;
      else if (st === 'REJECTED') rejectedBiz++;
      else pendingBiz++;
    });

    const activeVendors = vendors.filter(v => v.status === 'ACTIVE').length;
    const suspendedVendors = vendors.filter(
      v => v.status === 'SUSPENDED',
    ).length;

    return {
      pendingBiz,
      verifiedBiz,
      rejectedBiz,
      mediaCount: mediaQueue.length,
      activeVendors,
      suspendedVendors,
    };
  }, [businesses, mediaQueue.length, vendors]);

  // Filtered Businesses
  const filteredBusinesses = useMemo(() => {
    return businesses.filter(b => {
      const st = normalizeStatus(b.verificationStatus);
      if (bizFilter !== 'ALL' && st !== bizFilter) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const nameMatch = b.businessName?.toLowerCase().includes(q);
      const cityMatch = b.city?.toLowerCase().includes(q);
      const catMatch = b.category?.toLowerCase().includes(q);
      const vendor = vendorMap[b.vendorId];
      const ownerMatch =
        vendor?.name?.toLowerCase().includes(q) ||
        vendor?.email?.toLowerCase().includes(q);

      return Boolean(nameMatch || cityMatch || catMatch || ownerMatch);
    });
  }, [businesses, bizFilter, searchQuery, vendorMap]);

  // Filtered Vendors
  const filteredVendors = useMemo(() => {
    return vendors.filter(v => {
      if (vendorFilter !== 'ALL' && v.status !== vendorFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        v.name?.toLowerCase().includes(q) ||
        v.email?.toLowerCase().includes(q) ||
        v.phone?.toLowerCase().includes(q)
      );
    });
  }, [vendors, vendorFilter, searchQuery]);

  // Verification Handler
  const handleVerify = useCallback(
    async (businessId: string, status: 'VERIFIED' | 'REJECTED') => {
      if (!businessId || businessId === 'undefined') {
        Alert.alert('Verification Failed', 'Invalid business identifier.');
        return;
      }

      if (status === 'REJECTED') {
        setRejectBusinessId(businessId);
        setRejectReason('');
        setRejectDialogVisible(true);
        return;
      }

      try {
        setProcessingBizId(businessId);
        await verifyMutation.mutateAsync({
          id: businessId,
          status: 'VERIFIED',
        });
        refetchBiz();
        Alert.alert(
          'Listing Verified',
          'Business is now publicly active and bookable in the traveler Explorer.',
        );
      } catch (err: any) {
        Alert.alert('Verification Failed', err.message || 'Unable to verify.');
      } finally {
        setProcessingBizId(null);
      }
    },
    [verifyMutation, refetchBiz],
  );

  const handleConfirmReject = useCallback(async () => {
    if (!rejectBusinessId || rejectBusinessId === 'undefined') {
      Alert.alert('Rejection Failed', 'Invalid business identifier.');
      return;
    }
    try {
      setProcessingBizId(rejectBusinessId);
      await verifyMutation.mutateAsync({
        id: rejectBusinessId,
        status: 'REJECTED',
        rejectionReason:
          rejectReason || 'Documentation does not meet audit standards.',
      });
      setRejectDialogVisible(false);
      setRejectBusinessId(null);
      setRejectReason('');
      refetchBiz();
      Alert.alert(
        'Listing Rejected',
        'Audit status updated. Merchant can revise and re-submit.',
      );
    } catch (err: any) {
      Alert.alert(
        'Rejection Failed',
        err.message || 'Unable to update status.',
      );
    } finally {
      setProcessingBizId(null);
    }
  }, [rejectBusinessId, rejectReason, verifyMutation, refetchBiz]);

  // Media Moderation Handler
  const handleReviewMedia = useCallback(
    async (mediaId: string, status: 'APPROVED' | 'REJECTED') => {
      try {
        setProcessingMediaId(mediaId);
        await reviewMediaMutation.mutateAsync({
          id: mediaId,
          status,
        });
        refetchMedia();
      } catch (err: any) {
        Alert.alert(
          'Media Review Failed',
          err.message || 'Could not update photo.',
        );
      } finally {
        setProcessingMediaId(null);
      }
    },
    [reviewMediaMutation, refetchMedia],
  );

  // Vendor Suspension Handler
  const handleSuspendVendor = useCallback(
    (vendor: VendorProfile) => {
      Alert.alert(
        'Suspend Merchant Account',
        `Are you sure you want to suspend "${vendor.name}" (${vendor.email})? All associated listings and bookings will be frozen.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Suspend Account',
            style: 'destructive',
            onPress: async () => {
              try {
                setProcessingVendorId(vendor.id);
                await suspendVendorMutation.mutateAsync(vendor.id);
                refetchVendors();
                Alert.alert(
                  'Account Suspended',
                  `${vendor.name} has been suspended.`,
                );
              } catch (err: any) {
                Alert.alert(
                  'Error',
                  err.message || 'Vendor suspension failed.',
                );
              } finally {
                setProcessingVendorId(null);
              }
            },
          },
        ],
      );
    },
    [suspendVendorMutation, refetchVendors],
  );

  const isRefreshing =
    activeTab === 'VERIFY'
      ? isRefetchingBiz
      : activeTab === 'MEDIA'
        ? isRefetchingMedia
        : isRefetchingVendors;

  const handleRefreshAll = () => {
    refetchBiz();
    refetchMedia();
    refetchVendors();
  };

  return (
    <GlobalBackground>
      <View
        style={[
          styles.container,
          {
            paddingTop:
              Math.max(insets.top, 32) + (Platform.OS === 'web' ? 16 : 6),
          },
        ]}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[
              styles.iconBtn,
              {
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                borderColor: 'rgba(255, 255, 255, 0.2)',
              },
            ]}
          >
            <AppIcon name="arrow-left" size={18} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={{ flex: 1, marginLeft: 12 }}>
            <Typography
              variant="h2"
              weight="bold"
              style={{ color: '#FFFFFF', letterSpacing: -0.3 }}
            >
              Admin Operations
            </Typography>
            <Typography
              variant="caption"
              style={{ color: 'rgba(255, 255, 255, 0.75)' }}
            >
              Trust, verification & marketplace compliance
            </Typography>
          </View>

          <TouchableOpacity
            onPress={handleRefreshAll}
            style={[
              styles.iconBtn,
              {
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                borderColor: 'rgba(255, 255, 255, 0.2)',
              },
            ]}
          >
            <AppIcon name="refresh-cw" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Executive KPI Telemetry Strip */}
        <AdminKpiBar
          pendingCount={metrics.pendingBiz}
          mediaCount={metrics.mediaCount}
          verifiedCount={metrics.verifiedBiz}
          vendorCount={vendors.length}
          activeTab={activeTab}
          bizFilter={bizFilter}
          onSelectPending={() => {
            setActiveTab('VERIFY');
            setBizFilter('PENDING');
          }}
          onSelectMedia={() => setActiveTab('MEDIA')}
          onSelectVerified={() => {
            setActiveTab('VERIFY');
            setBizFilter('VERIFIED');
          }}
          onSelectVendors={() => {
            setActiveTab('VENDORS');
            setVendorFilter('ALL');
          }}
        />

        {/* Segmented Tab Controller */}
        <AdminTabBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          bizCount={businesses.length}
          mediaCount={mediaQueue.length}
          vendorCount={vendors.length}
        />

        {/* Search & Sub-Filter Toolbar */}
        {activeTab !== 'MEDIA' && (
          <View style={styles.filterToolbar}>
            <Input
              placeholder={
                activeTab === 'VERIFY'
                  ? 'Search business, city, category, or owner...'
                  : 'Search merchant name, email, or phone...'
              }
              value={searchQuery}
              onChangeText={setSearchQuery}
            />

            {activeTab === 'VERIFY' ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.subFilterRow}
              >
                {(
                  [
                    { key: 'ALL', label: `All (${businesses.length})` },
                    {
                      key: 'PENDING',
                      label: `Pending (${metrics.pendingBiz})`,
                    },
                    {
                      key: 'VERIFIED',
                      label: `Verified (${metrics.verifiedBiz})`,
                    },
                    {
                      key: 'REJECTED',
                      label: `Rejected (${metrics.rejectedBiz})`,
                    },
                  ] as const
                ).map(pill => {
                  const active = bizFilter === pill.key;
                  return (
                    <TouchableOpacity
                      key={pill.key}
                      onPress={() => setBizFilter(pill.key)}
                      style={[
                        styles.subFilterChip,
                        {
                          backgroundColor: active
                            ? `${theme.colors.primary}18`
                            : theme.colors.surface,
                          borderColor: active
                            ? theme.colors.primary
                            : theme.colors.borderLight,
                        },
                      ]}
                    >
                      <Typography
                        variant="caption"
                        weight={active ? 'bold' : 'medium'}
                        style={{
                          color: active
                            ? theme.colors.primary
                            : theme.colors.textSecondary,
                          fontSize: 11,
                        }}
                      >
                        {pill.label}
                      </Typography>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.subFilterRow}
              >
                {(
                  [
                    { key: 'ALL', label: `All (${vendors.length})` },
                    {
                      key: 'ACTIVE',
                      label: `Active (${metrics.activeVendors})`,
                    },
                    {
                      key: 'SUSPENDED',
                      label: `Suspended (${metrics.suspendedVendors})`,
                    },
                  ] as const
                ).map(pill => {
                  const active = vendorFilter === pill.key;
                  return (
                    <TouchableOpacity
                      key={pill.key}
                      onPress={() => setVendorFilter(pill.key)}
                      style={[
                        styles.subFilterChip,
                        {
                          backgroundColor: active
                            ? `${theme.colors.primary}18`
                            : theme.colors.surface,
                          borderColor: active
                            ? theme.colors.primary
                            : theme.colors.borderLight,
                        },
                      ]}
                    >
                      <Typography
                        variant="caption"
                        weight={active ? 'bold' : 'medium'}
                        style={{
                          color: active
                            ? theme.colors.primary
                            : theme.colors.textSecondary,
                          fontSize: 11,
                        }}
                      >
                        {pill.label}
                      </Typography>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
          </View>
        )}

        {/* Main Scroll Feed */}
        <ScrollView
          style={styles.content}
          contentContainerStyle={[
            styles.scrollBody,
            { paddingBottom: insets.bottom + 40 },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefreshAll}
            />
          }
        >
          {/* TAB 1: BUSINESSES */}
          {activeTab === 'VERIFY' && (
            <View style={{ gap: 10 }}>
              {filteredBusinesses.map(b => (
                <BusinessAuditCard
                  key={b.id}
                  business={b}
                  vendor={vendorMap[b.vendorId]}
                  isBusy={processingBizId === b.id}
                  onInspect={bizId => setSelectedInspectBusinessId(bizId)}
                  onQuickVerify={bizId => handleVerify(bizId, 'VERIFIED')}
                />
              ))}
            </View>
          )}

          {/* TAB 2: MEDIA MODERATION QUEUE */}
          {activeTab === 'MEDIA' && (
            <MediaQueueView
              mediaQueue={mediaQueue}
              processingMediaId={processingMediaId}
              onReviewMedia={handleReviewMedia}
              onInspectBusiness={bizId => setSelectedInspectBusinessId(bizId)}
            />
          )}

          {/* TAB 3: REGISTERED MERCHANTS */}
          {activeTab === 'VENDORS' && (
            <VendorsListView
              vendors={filteredVendors}
              businesses={businesses}
              processingVendorId={processingVendorId}
              onInspectVendor={vendor => setSelectedInspectVendor(vendor)}
              onSuspendVendor={handleSuspendVendor}
            />
          )}
        </ScrollView>

        {/* Full Business Dossier Inspection Modal */}
        <BusinessInspectModal
          businessId={selectedInspectBusinessId}
          visible={!!selectedInspectBusinessId}
          onClose={() => setSelectedInspectBusinessId(null)}
          onVerify={handleVerify}
          onReviewMedia={handleReviewMedia}
          vendors={vendors}
          isVerifying={verifyMutation.isPending}
          processingMediaId={processingMediaId}
        />

        {/* Vendor Account Dossier Modal */}
        <VendorInspectModal
          vendor={selectedInspectVendor}
          visible={!!selectedInspectVendor}
          onClose={() => setSelectedInspectVendor(null)}
          businesses={businesses}
          onInspectBusiness={bizId => setSelectedInspectBusinessId(bizId)}
          onSuspendVendor={handleSuspendVendor}
        />

        {/* Rejection Preset Dialog */}
        <AdminRejectDialog
          visible={rejectDialogVisible}
          onClose={() => setRejectDialogVisible(false)}
          reason={rejectReason}
          onReasonChange={setRejectReason}
          onConfirm={handleConfirmReject}
          isLoading={verifyMutation.isPending}
        />
      </View>
    </GlobalBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterToolbar: {
    paddingHorizontal: 16,
    marginBottom: 10,
    gap: 8,
  },
  subFilterRow: {
    gap: 6,
    paddingVertical: 2,
  },
  subFilterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  content: {
    flex: 1,
  },
  scrollBody: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
});

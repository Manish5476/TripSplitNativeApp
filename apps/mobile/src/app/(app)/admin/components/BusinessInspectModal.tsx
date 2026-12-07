import React, { useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Modal,
  Image,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { GlassCard } from '../../../../components/ui/GlassCard';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';
import AppIcon from '../../../../components/common/AppIcon';
import {
  useAdminBusinessDetail,
  useAdminBusinessSection,
} from '../../../../hooks/useLocal';
import {
  BusinessMedia,
  BusinessOffer,
  BusinessService,
  VendorProfile,
} from '../../../../types/local.types';
import { formatCurrency } from '../../../../utils/formatters';

interface BusinessInspectModalProps {
  businessId: string | null;
  visible: boolean;
  onClose: () => void;
  onVerify: (id: string, status: 'VERIFIED' | 'REJECTED') => void;
  onReviewMedia?: (id: string, status: 'APPROVED' | 'REJECTED') => void;
  vendors: VendorProfile[];
  isVerifying: boolean;
  processingMediaId: string | null;
}

function normalizeStatus(status?: string): 'VERIFIED' | 'REJECTED' | 'PENDING' {
  const s = (status || '').toUpperCase();
  if (s === 'VERIFIED' || s === 'APPROVED') return 'VERIFIED';
  if (s === 'REJECTED' || s === 'REVOKED') return 'REJECTED';
  return 'PENDING';
}

function formatLabel(raw?: string): string {
  if (!raw) return 'Standard';
  return raw
    .toLowerCase()
    .split('_')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function BusinessInspectModal({
  businessId,
  visible,
  onClose,
  onVerify,
  onReviewMedia,
  vendors,
  isVerifying,
  processingMediaId,
}: BusinessInspectModalProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const activeInspectId = visible && businessId ? businessId : undefined;
  const { data: b, isLoading } = useAdminBusinessDetail(activeInspectId, {
    view: 'summary',
    enabled: Boolean(activeInspectId),
  });
  const { data: mediaSection } = useAdminBusinessSection<BusinessMedia>(
    activeInspectId,
    'media',
    { page: 1, limit: 20, enabled: Boolean(activeInspectId) },
  );
  const { data: servicesSection, isLoading: isLoadingServices } =
    useAdminBusinessSection<BusinessService>(activeInspectId, 'services', {
      page: 1,
      limit: 20,
      enabled: Boolean(activeInspectId),
    });
  const { data: offersSection } = useAdminBusinessSection<BusinessOffer>(
    activeInspectId,
    'offers',
    { page: 1, limit: 20, enabled: Boolean(activeInspectId) },
  );

  const mediaList = useMemo(
    () =>
      mediaSection?.items && mediaSection.items.length > 0
        ? mediaSection.items
        : b?.media || [],
    [mediaSection?.items, b?.media],
  );
  const services = useMemo(
    () =>
      servicesSection?.items && servicesSection.items.length > 0
        ? servicesSection.items
        : b?.services || [],
    [servicesSection?.items, b?.services],
  );
  const offers = useMemo(
    () =>
      offersSection?.items && offersSection.items.length > 0
        ? offersSection.items
        : b?.offers || [],
    [offersSection?.items, b?.offers],
  );

  const vendor = useMemo(
    () =>
      vendors.find(v => v.id === b?.vendorId) ||
      ((b as any)?.vendor as VendorProfile | undefined),
    [vendors, b],
  );

  // Automated Audit Readiness Checks
  const auditChecks = useMemo(() => {
    if (!b) return [];
    const hasContact = Boolean(
      vendor?.phone || b.phone || vendor?.email || b.email,
    );
    const hasLocation = Boolean(
      (b.latitude && b.longitude) || (b.address && b.city),
    );
    const mediaTotal =
      b._count?.media ?? mediaSection?.pagination?.total ?? mediaList.length;
    const servicesTotal =
      b._count?.services ??
      servicesSection?.pagination?.total ??
      services.length;
    const hasMedia = mediaTotal > 0;
    const hasServices = servicesTotal > 0;
    const isVendorActive = (vendor?.status || 'ACTIVE') === 'ACTIVE';

    return [
      { label: 'Active Merchant Account', passed: isVendorActive },
      { label: 'Direct Phone / Email Contact', passed: hasContact },
      { label: 'Physical Address & Coordinates', passed: hasLocation },
      { label: `Storefront Media (${mediaTotal})`, passed: hasMedia },
      { label: `Bookable Services (${servicesTotal})`, passed: hasServices },
    ];
  }, [
    b,
    vendor,
    mediaList.length,
    services.length,
    mediaSection?.pagination?.total,
    servicesSection?.pagination?.total,
  ]);

  if (!businessId) return null;

  const statusNorm = normalizeStatus(b?.verificationStatus);
  const isVerified = statusNorm === 'VERIFIED';
  const passedCount = auditChecks.filter(c => c.passed).length;

  const handleOpenMaps = () => {
    if (!b) return;
    if (b.googleMapsUrl) {
      Linking.openURL(b.googleMapsUrl);
    } else if (b.latitude && b.longitude) {
      const url = Platform.select({
        ios: `maps:0,0?q=${encodeURIComponent(b.businessName)}@${b.latitude},${b.longitude}`,
        android: `geo:0,0?q=${b.latitude},${b.longitude}(${encodeURIComponent(b.businessName)})`,
        default: `https://maps.google.com/?q=${b.latitude},${b.longitude}`,
      });
      Linking.openURL(
        url || `https://maps.google.com/?q=${b.latitude},${b.longitude}`,
      );
    } else if (b.address) {
      Linking.openURL(
        `https://maps.google.com/?q=${encodeURIComponent(
          `${b.businessName}, ${b.address}, ${b.city || ''}`,
        )}`,
      );
    }
  };

  const handleCall = (phone?: string) => {
    if (phone) Linking.openURL(`tel:${phone}`);
  };

  const handleWhatsApp = (wa?: string) => {
    if (!wa) return;
    const cleanNumber = wa.replace(/[^0-9]/g, '');
    Linking.openURL(`https://wa.me/${cleanNumber}`);
  };

  const handleEmail = (email?: string) => {
    if (email) Linking.openURL(`mailto:${email}`);
  };

  const handleWebsite = (url?: string) => {
    if (!url) return;
    const validUrl = url.startsWith('http') ? url : `https://${url}`;
    Linking.openURL(validUrl);
  };

  const validBusinessId =
    businessId || (b as any)?.id || (b as any)?._id || (b as any)?.business?.id;

  const handlePreviewAsTraveler = () => {
    if (!validBusinessId) return;
    onClose();
    router.push(`/explore/business/${validBusinessId}` as any);
  };

  const primaryPhone = vendor?.phone || b?.phone;
  const primaryEmail = vendor?.email || b?.email;
  const primaryWhatsApp = b?.whatsapp || b?.whatsappNumber;
  const primaryWebsite = b?.website || b?.websiteUrl;

  const bottomSafePadding =
    Math.max(insets.bottom, Platform.OS === 'android' ? 24 : 16) + 12;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View
        style={[styles.modalRoot, { backgroundColor: theme.colors.background }]}
      >
        {/* Sticky Top Header */}
        <View
          style={[
            styles.modalHeader,
            {
              paddingTop: Platform.OS === 'ios' ? insets.top + 8 : 16,
              borderBottomColor: theme.colors.borderLight,
              backgroundColor: theme.colors.surface,
            },
          ]}
        >
          <TouchableOpacity
            onPress={onClose}
            style={[
              styles.iconCircleBtn,
              { backgroundColor: `${theme.colors.textSecondary}18` },
            ]}
          >
            <AppIcon name="x" size={18} color={theme.colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.modalHeaderTitleWrap}>
            <Typography
              variant="body"
              weight="bold"
              numberOfLines={1}
              style={{ color: theme.colors.textPrimary, fontSize: 16 }}
            >
              Business Audit Dossier
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, fontSize: 11 }}
            >
              ID: {businessId.slice(0, 16)}...
            </Typography>
          </View>

          <TouchableOpacity
            onPress={handlePreviewAsTraveler}
            style={[
              styles.previewPill,
              {
                backgroundColor: 'rgba(56, 189, 248, 0.1)',
                borderColor: 'rgba(56, 189, 248, 0.3)',
              },
            ]}
          >
            <AppIcon name="external-link" size={12} color="#38BDF8" />
            <Typography
              variant="caption"
              weight="bold"
              style={{ color: '#38BDF8', marginLeft: 4, fontSize: 11 }}
            >
              Public View
            </Typography>
          </TouchableOpacity>
        </View>

        {/* Scrollable Dossier Body */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginTop: 12 }}
            >
              Loading merchant audit portfolio...
            </Typography>
          </View>
        ) : !b ? (
          <View style={styles.loadingContainer}>
            <AppIcon name="alert-circle" size={32} color="#EF4444" />
            <Typography
              variant="body"
              weight="bold"
              style={{ color: theme.colors.textPrimary, marginTop: 8 }}
            >
              Business Not Found
            </Typography>
          </View>
        ) : (
          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={[
              styles.modalScrollBody,
              { paddingBottom: bottomSafePadding + 70 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {/* Hero Summary Card */}
            <GlassCard variant="subtle" padding="lg" style={styles.heroCard}>
              <View style={styles.rowBetweenStart}>
                <View style={{ flex: 1, marginRight: 12 }}>
                  <Typography
                    variant="h2"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary, fontSize: 20 }}
                  >
                    {b.businessName}
                  </Typography>
                  <View style={styles.badgeRow}>
                    <Badge label={formatLabel(b.category)} variant="neutral" />
                    {b.city ? <Badge label={b.city} variant="neutral" /> : null}
                  </View>
                </View>

                <Badge
                  label={b.verificationStatus || 'PENDING'}
                  variant={
                    isVerified
                      ? 'verified'
                      : statusNorm === 'REJECTED'
                        ? 'danger'
                        : 'warning'
                  }
                />
              </View>

              {/* Quick Contact Action Tiles */}
              <View
                style={[
                  styles.quickContactDock,
                  { borderTopColor: theme.colors.borderLight },
                ]}
              >
                <TouchableOpacity
                  disabled={!primaryPhone}
                  onPress={() => handleCall(primaryPhone)}
                  style={[
                    styles.quickActionTile,
                    {
                      backgroundColor: primaryPhone
                        ? `${theme.colors.primary}12`
                        : `${theme.colors.textSecondary}08`,
                      borderColor: primaryPhone
                        ? `${theme.colors.primary}30`
                        : theme.colors.borderLight,
                      opacity: primaryPhone ? 1 : 0.45,
                    },
                  ]}
                >
                  <AppIcon
                    name="phone"
                    size={15}
                    color={
                      primaryPhone
                        ? theme.colors.primary
                        : theme.colors.textTertiary
                    }
                  />
                  <Typography
                    variant="caption"
                    weight="semibold"
                    style={{
                      color: primaryPhone
                        ? theme.colors.textPrimary
                        : theme.colors.textTertiary,
                      marginTop: 4,
                      fontSize: 11,
                    }}
                  >
                    Call
                  </Typography>
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={!primaryWhatsApp}
                  onPress={() => handleWhatsApp(primaryWhatsApp)}
                  style={[
                    styles.quickActionTile,
                    {
                      backgroundColor: primaryWhatsApp
                        ? 'rgba(16, 185, 129, 0.12)'
                        : `${theme.colors.textSecondary}08`,
                      borderColor: primaryWhatsApp
                        ? 'rgba(16, 185, 129, 0.3)'
                        : theme.colors.borderLight,
                      opacity: primaryWhatsApp ? 1 : 0.45,
                    },
                  ]}
                >
                  <AppIcon
                    name="message-circle"
                    size={15}
                    color={
                      primaryWhatsApp ? '#10B981' : theme.colors.textTertiary
                    }
                  />
                  <Typography
                    variant="caption"
                    weight="semibold"
                    style={{
                      color: primaryWhatsApp
                        ? '#10B981'
                        : theme.colors.textTertiary,
                      marginTop: 4,
                      fontSize: 11,
                    }}
                  >
                    WhatsApp
                  </Typography>
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={!primaryEmail}
                  onPress={() => handleEmail(primaryEmail)}
                  style={[
                    styles.quickActionTile,
                    {
                      backgroundColor: primaryEmail
                        ? `${theme.colors.primary}12`
                        : `${theme.colors.textSecondary}08`,
                      borderColor: primaryEmail
                        ? `${theme.colors.primary}30`
                        : theme.colors.borderLight,
                      opacity: primaryEmail ? 1 : 0.45,
                    },
                  ]}
                >
                  <AppIcon
                    name="mail"
                    size={15}
                    color={
                      primaryEmail
                        ? theme.colors.primary
                        : theme.colors.textTertiary
                    }
                  />
                  <Typography
                    variant="caption"
                    weight="semibold"
                    style={{
                      color: primaryEmail
                        ? theme.colors.textPrimary
                        : theme.colors.textTertiary,
                      marginTop: 4,
                      fontSize: 11,
                    }}
                  >
                    Email
                  </Typography>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleOpenMaps}
                  style={[
                    styles.quickActionTile,
                    {
                      backgroundColor: 'rgba(245, 158, 11, 0.12)',
                      borderColor: 'rgba(245, 158, 11, 0.3)',
                    },
                  ]}
                >
                  <AppIcon name="map-pin" size={15} color="#F59E0B" />
                  <Typography
                    variant="caption"
                    weight="semibold"
                    style={{ color: '#F59E0B', marginTop: 4, fontSize: 11 }}
                  >
                    Maps
                  </Typography>
                </TouchableOpacity>
              </View>
            </GlassCard>

            {/* Audit Readiness Checklist */}
            <GlassCard variant="subtle" padding="md" style={styles.sectionCard}>
              <View style={styles.rowBetween}>
                <View style={styles.sectionTitleRowCompact}>
                  <AppIcon
                    name="shield"
                    size={16}
                    color={theme.colors.primary}
                  />
                  <Typography
                    variant="body"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
                  >
                    Audit Readiness Checklist
                  </Typography>
                </View>

                <Badge
                  label={`${passedCount}/${auditChecks.length} PASSED`}
                  variant={
                    passedCount === auditChecks.length ? 'verified' : 'warning'
                  }
                />
              </View>

              <View style={styles.checklistGrid}>
                {auditChecks.map((chk, idx) => (
                  <View key={idx} style={styles.checklistItem}>
                    <View
                      style={[
                        styles.checkStatusDot,
                        {
                          backgroundColor: chk.passed
                            ? 'rgba(16, 185, 129, 0.15)'
                            : 'rgba(245, 158, 11, 0.15)',
                        },
                      ]}
                    >
                      <AppIcon
                        name={chk.passed ? 'check' : 'clock'}
                        size={12}
                        color={chk.passed ? '#10B981' : '#F59E0B'}
                      />
                    </View>
                    <Typography
                      variant="caption"
                      weight={chk.passed ? 'medium' : 'normal'}
                      style={{
                        color: chk.passed
                          ? theme.colors.textPrimary
                          : theme.colors.textSecondary,
                        marginLeft: 10,
                        fontSize: 12,
                      }}
                    >
                      {chk.label}
                    </Typography>
                  </View>
                ))}
              </View>
            </GlassCard>

            {/* Merchant & Owner Identity */}
            <GlassCard variant="subtle" padding="md" style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <AppIcon name="user" size={16} color={theme.colors.primary} />
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
                >
                  Merchant & Owner Identity
                </Typography>
              </View>

              <View style={styles.infoRow}>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary, width: 105 }}
                >
                  Vendor Name:
                </Typography>
                <Typography
                  variant="body"
                  weight="semibold"
                  style={{ color: theme.colors.textPrimary, flex: 1 }}
                >
                  {vendor?.name || 'Registered Merchant'}
                </Typography>
              </View>

              <View style={styles.infoRow}>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary, width: 105 }}
                >
                  Account Email:
                </Typography>
                <TouchableOpacity
                  disabled={!primaryEmail}
                  onPress={() => handleEmail(primaryEmail)}
                  style={styles.inlineLinkRow}
                >
                  <Typography
                    variant="caption"
                    weight="medium"
                    style={{
                      color: primaryEmail
                        ? theme.colors.primary
                        : theme.colors.textTertiary,
                      flex: 1,
                    }}
                  >
                    {primaryEmail || 'No email registered'}
                  </Typography>
                  {primaryEmail ? (
                    <AppIcon
                      name="external-link"
                      size={12}
                      color={theme.colors.primary}
                    />
                  ) : null}
                </TouchableOpacity>
              </View>

              <View style={styles.infoRow}>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary, width: 105 }}
                >
                  Direct Phone:
                </Typography>
                <TouchableOpacity
                  disabled={!primaryPhone}
                  onPress={() => handleCall(primaryPhone)}
                  style={styles.inlineLinkRow}
                >
                  <Typography
                    variant="caption"
                    weight="medium"
                    style={{
                      color: primaryPhone
                        ? theme.colors.primary
                        : theme.colors.textTertiary,
                      flex: 1,
                    }}
                  >
                    {primaryPhone || 'No phone registered'}
                  </Typography>
                  {primaryPhone ? (
                    <AppIcon
                      name="phone"
                      size={12}
                      color={theme.colors.primary}
                    />
                  ) : null}
                </TouchableOpacity>
              </View>

              <View style={styles.infoRow}>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary, width: 105 }}
                >
                  Account Status:
                </Typography>
                <Badge
                  label={vendor?.status || 'ACTIVE'}
                  variant={
                    (vendor?.status || 'ACTIVE') === 'ACTIVE'
                      ? 'verified'
                      : 'danger'
                  }
                />
              </View>
            </GlassCard>

            {/* Premises & Physical Location */}
            <GlassCard variant="subtle" padding="md" style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <AppIcon
                  name="map-pin"
                  size={16}
                  color={theme.colors.primary}
                />
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
                >
                  Premises & Physical Location
                </Typography>
              </View>

              <Typography
                variant="body"
                weight="semibold"
                style={{ color: theme.colors.textPrimary, marginTop: 2 }}
              >
                {b.address || 'Street address not specified'}
              </Typography>
              <Typography
                variant="caption"
                style={{ color: theme.colors.textSecondary, marginTop: 2 }}
              >
                {[b.city, b.state, b.country, b.postalCode]
                  .filter(Boolean)
                  .join(', ')}
              </Typography>

              {b.description ? (
                <View
                  style={[
                    styles.descriptionBox,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.borderLight,
                    },
                  ]}
                >
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    Merchant Description
                  </Typography>
                  <Typography
                    variant="caption"
                    style={{
                      color: theme.colors.textPrimary,
                      marginTop: 4,
                      lineHeight: 18,
                    }}
                  >
                    {b.description}
                  </Typography>
                </View>
              ) : null}

              <View style={[styles.actionRow, { marginTop: 12 }]}>
                <Button
                  title="Open on Google Maps"
                  variant="outline"
                  size="sm"
                  onPress={handleOpenMaps}
                  style={{ flex: 1 }}
                  leftIcon={
                    <AppIcon
                      name="map-pin"
                      size={14}
                      color={theme.colors.textPrimary}
                    />
                  }
                />
                {primaryWebsite ? (
                  <Button
                    title="Visit Website"
                    variant="outline"
                    size="sm"
                    onPress={() => handleWebsite(primaryWebsite)}
                    style={{ flex: 1 }}
                    leftIcon={
                      <AppIcon
                        name="globe"
                        size={14}
                        color={theme.colors.textPrimary}
                      />
                    }
                  />
                ) : null}
              </View>
            </GlassCard>

            {/* Uploaded Storefront Media & Moderation */}
            <GlassCard variant="subtle" padding="md" style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <AppIcon name="camera" size={16} color={theme.colors.primary} />
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
                >
                  Storefront Photos ({b._count?.media ?? mediaList.length})
                </Typography>
              </View>

              {mediaList.length === 0 ? (
                <Typography
                  variant="caption"
                  style={{
                    color: theme.colors.textTertiary,
                    fontStyle: 'italic',
                  }}
                >
                  No storefront or gallery photos uploaded yet.
                </Typography>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.mediaRow}
                >
                  {mediaList.map((m: any) => {
                    const isBusy = processingMediaId === m.id;
                    const isApproved = m.moderationStatus === 'APPROVED';
                    return (
                      <View
                        key={m.id}
                        style={[
                          styles.mediaCard,
                          { borderColor: theme.colors.borderLight },
                        ]}
                      >
                        <View style={styles.mediaThumbContainer}>
                          <Image
                            source={{ uri: m.url }}
                            style={styles.mediaThumb}
                            resizeMode="cover"
                          />
                          <View style={styles.mediaBadge}>
                            <Typography
                              variant="caption"
                              weight="bold"
                              style={{
                                color: isApproved ? '#10B981' : '#F59E0B',
                                fontSize: 9,
                              }}
                            >
                              {m.moderationStatus || 'PENDING'}
                            </Typography>
                          </View>
                        </View>

                        {onReviewMedia && (
                          <View style={styles.inlineMediaActions}>
                            <TouchableOpacity
                              disabled={isBusy}
                              onPress={() => onReviewMedia(m.id, 'REJECTED')}
                              style={[
                                styles.inlineMediaBtn,
                                { backgroundColor: 'rgba(239, 68, 68, 0.14)' },
                              ]}
                            >
                              <AppIcon name="x" size={12} color="#EF4444" />
                            </TouchableOpacity>
                            <TouchableOpacity
                              disabled={isBusy}
                              onPress={() => onReviewMedia(m.id, 'APPROVED')}
                              style={[
                                styles.inlineMediaBtn,
                                { backgroundColor: 'rgba(16, 185, 129, 0.14)' },
                              ]}
                            >
                              <AppIcon name="check" size={12} color="#10B981" />
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>
                    );
                  })}
                </ScrollView>
              )}
            </GlassCard>

            {/* Published Services */}
            <GlassCard variant="subtle" padding="md" style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <AppIcon
                  name="package"
                  size={16}
                  color={theme.colors.primary}
                />
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
                >
                  Published Services ({services.length})
                </Typography>
              </View>

              {isLoadingServices ? (
                <ActivityIndicator
                  size="small"
                  color={theme.colors.primary}
                  style={{ marginVertical: 12 }}
                />
              ) : services.length === 0 ? (
                <Typography
                  variant="caption"
                  style={{
                    color: theme.colors.textTertiary,
                    fontStyle: 'italic',
                  }}
                >
                  No services configured yet.
                </Typography>
              ) : (
                <View style={{ gap: 8, marginTop: 4 }}>
                  {services.map((s: any) => {
                    const price = s.priceMinor || s.basePriceMinor || 0;
                    return (
                      <View
                        key={s.id}
                        style={[
                          styles.serviceItem,
                          {
                            backgroundColor: theme.colors.surface,
                            borderColor: theme.colors.borderLight,
                          },
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Typography
                            variant="body"
                            weight="semibold"
                            style={{ color: theme.colors.textPrimary }}
                          >
                            {s.name || s.serviceName}
                          </Typography>
                          <Typography
                            variant="caption"
                            style={{ color: theme.colors.textSecondary }}
                          >
                            {formatLabel(s.serviceType)}
                            {s.capacity ? ` · Max ${s.capacity} guests` : ''}
                          </Typography>
                        </View>
                        <View
                          style={{ alignItems: 'flex-end', marginLeft: 10 }}
                        >
                          <Typography
                            variant="body"
                            weight="bold"
                            style={{ color: '#10B981' }}
                          >
                            {formatCurrency(price / 100, s.currency || 'INR')}
                          </Typography>
                          <Badge
                            label={
                              s.isAvailable !== false ? 'Active' : 'Paused'
                            }
                            variant={
                              s.isAvailable !== false ? 'verified' : 'neutral'
                            }
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </GlassCard>

            {/* Active Offers */}
            {offers.length > 0 && (
              <GlassCard
                variant="subtle"
                padding="md"
                style={styles.sectionCard}
              >
                <View style={styles.sectionTitleRow}>
                  <AppIcon name="tag" size={16} color={theme.colors.primary} />
                  <Typography
                    variant="body"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
                  >
                    Promotional Offers ({offers.length})
                  </Typography>
                </View>
                <View style={{ gap: 8 }}>
                  {offers.map((o: any) => (
                    <View
                      key={o.id}
                      style={[
                        styles.serviceItem,
                        {
                          backgroundColor: theme.colors.surface,
                          borderColor: theme.colors.borderLight,
                        },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <Typography
                          variant="body"
                          weight="semibold"
                          style={{ color: theme.colors.textPrimary }}
                        >
                          {o.title}
                        </Typography>
                        <Typography
                          variant="caption"
                          style={{ color: theme.colors.textSecondary }}
                        >
                          {o.discountType === 'PERCENTAGE'
                            ? `${o.discountValue}% OFF`
                            : o.discountValue
                              ? formatCurrency(
                                  o.discountValue,
                                  o.currency || 'INR',
                                )
                              : 'Special Promotion'}
                        </Typography>
                      </View>
                      <Badge
                        label={o.status?.toUpperCase() || 'LIVE'}
                        variant="verified"
                      />
                    </View>
                  ))}
                </View>
              </GlassCard>
            )}
          </ScrollView>
        )}

        {/* Sticky High-Contrast Decision Footer */}
        {b && (
          <View
            style={[
              styles.stickyDecisionFooter,
              {
                paddingBottom: bottomSafePadding,
                backgroundColor: theme.colors.surface,
                borderTopColor: theme.colors.borderLight,
              },
            ]}
          >
            {!isVerified ? (
              <View style={styles.footerActionRow}>
                <TouchableOpacity
                  disabled={isVerifying || !validBusinessId}
                  onPress={() =>
                    validBusinessId && onVerify(validBusinessId, 'REJECTED')
                  }
                  style={[
                    styles.primaryDecisionBtn,
                    {
                      backgroundColor: 'rgba(239, 68, 68, 0.16)',
                      borderColor: '#EF4444',
                      borderWidth: 1.5,
                    },
                  ]}
                >
                  <AppIcon name="x-circle" size={18} color="#EF4444" />
                  <Typography
                    variant="body"
                    weight="bold"
                    style={{ color: '#EF4444', marginLeft: 8 }}
                  >
                    Reject / Flag
                  </Typography>
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={isVerifying || !validBusinessId}
                  onPress={() =>
                    validBusinessId && onVerify(validBusinessId, 'VERIFIED')
                  }
                  style={[
                    styles.primaryDecisionBtn,
                    {
                      backgroundColor: '#10B981',
                      borderColor: '#10B981',
                      borderWidth: 1.5,
                    },
                  ]}
                >
                  {isVerifying ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <AppIcon name="check-circle" size={18} color="#FFFFFF" />
                      <Typography
                        variant="body"
                        weight="bold"
                        style={{ color: '#FFFFFF', marginLeft: 8 }}
                      >
                        Approve & Verify
                      </Typography>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.footerActionRow}>
                <TouchableOpacity
                  disabled={isVerifying || !validBusinessId}
                  onPress={() =>
                    validBusinessId && onVerify(validBusinessId, 'REJECTED')
                  }
                  style={[
                    styles.primaryDecisionBtn,
                    {
                      backgroundColor: '#DC2626',
                      borderColor: '#DC2626',
                      borderWidth: 1.5,
                    },
                  ]}
                >
                  <AppIcon name="slash" size={18} color="#FFFFFF" />
                  <Typography
                    variant="body"
                    weight="bold"
                    style={{ color: '#FFFFFF', marginLeft: 8 }}
                  >
                    Revoke Approval
                  </Typography>
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={isVerifying || !validBusinessId}
                  onPress={() =>
                    validBusinessId && onVerify(validBusinessId, 'VERIFIED')
                  }
                  style={[
                    styles.primaryDecisionBtn,
                    {
                      backgroundColor: 'transparent',
                      borderColor: theme.colors.borderStrong,
                      borderWidth: 1.5,
                    },
                  ]}
                >
                  {isVerifying ? (
                    <ActivityIndicator
                      size="small"
                      color={theme.colors.textPrimary}
                    />
                  ) : (
                    <>
                      <AppIcon
                        name="check"
                        size={18}
                        color={theme.colors.textPrimary}
                      />
                      <Typography
                        variant="body"
                        weight="bold"
                        style={{
                          color: theme.colors.textPrimary,
                          marginLeft: 8,
                        }}
                      >
                        Re-confirm Audit
                      </Typography>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  iconCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeaderTitleWrap: {
    flex: 1,
    marginHorizontal: 12,
  },
  previewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  modalScroll: {
    flex: 1,
  },
  modalScrollBody: {
    padding: 16,
    gap: 12,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  heroCard: {
    borderRadius: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  quickContactDock: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  quickActionTile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  sectionCard: {
    borderRadius: 16,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitleRowCompact: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checklistGrid: {
    marginTop: 10,
    gap: 8,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkStatusDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
  },
  inlineLinkRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  descriptionBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  mediaRow: {
    gap: 10,
    paddingVertical: 4,
  },
  mediaCard: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  mediaThumbContainer: {
    width: 130,
    height: 96,
    position: 'relative',
    backgroundColor: '#0F172A',
  },
  mediaThumb: {
    width: '100%',
    height: '100%',
  },
  mediaBadge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  inlineMediaActions: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
  },
  inlineMediaBtn: {
    flex: 1,
    paddingVertical: 5,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  stickyDecisionFooter: {
    paddingHorizontal: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  footerActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryDecisionBtn: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowBetweenStart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
});

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Platform,
  Modal,
  Image,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTheme } from '../../../providers/ThemeProvider';
import { Typography } from '../../../components/ui/Typography';
import { GlassCard } from '../../../components/ui/GlassCard';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Dialog } from '../../../components/ui/Dialog';
import { Input } from '../../../components/ui/Input';
import { GlobalBackground } from '../../../components/ui/GlobalBackground';
import AppIcon from '../../../components/common/AppIcon';
import {
  useAdminBusinesses,
  useAdminBusinessDetail,
  useAdminMediaQueue,
  useAdminVendors,
  useVerifyBusiness,
  useReviewMedia,
  useSuspendVendor,
  useBusinessServices,
  useBusinessOffers,
} from '../../../hooks/useLocal';
import { Business, VendorProfile } from '../../../types/local.types';
import { formatCurrency, formatDate } from '../../../utils/formatters';

// ============================================================================
// Business & Vendor Inspection Modal
// ============================================================================
interface InspectModalProps {
  businessId: string | null;
  visible: boolean;
  onClose: () => void;
  onVerify: (id: string, status: 'VERIFIED' | 'REJECTED') => void;
  vendors: VendorProfile[];
  isVerifying: boolean;
}

function AdminBusinessInspectModal({
  businessId,
  visible,
  onClose,
  onVerify,
  vendors,
  isVerifying,
}: InspectModalProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const { data: businessDetail, isLoading } = useAdminBusinessDetail(
    businessId || undefined,
  );
  const { data: services = [], isLoading: isLoadingServices } =
    useBusinessServices(businessId || undefined);
  const { data: offers = [] } = useBusinessOffers(businessId || undefined);

  if (!businessId) return null;

  const b = businessDetail;
  const vendor = vendors.find(v => v.id === b?.vendorId);
  const isVerified = b?.verificationStatus?.toUpperCase() === 'VERIFIED';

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
          `${b.businessName}, ${b.address}, ${b.city}`,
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

  const handlePreviewAsTraveler = () => {
    if (!b) return;
    onClose();
    router.push(`/explore/business/${b.id}` as any);
  };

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
        {/* Sticky Header */}
        <View
          style={[
            styles.modalHeader,
            {
              paddingTop: Platform.OS === 'ios' ? insets.top + 8 : 16,
              borderBottomColor: theme.colors.borderLight,
            },
          ]}
        >
          <TouchableOpacity onPress={onClose} style={styles.modalCloseBtn}>
            <AppIcon name="x" size={22} color={theme.colors.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1, marginHorizontal: 12 }}>
            <Typography
              variant="body"
              weight="bold"
              style={{ color: theme.colors.textPrimary }}
            >
              Vendor & Business Audit
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary }}
            >
              Review full credentials & services
            </Typography>
          </View>
          <TouchableOpacity
            onPress={handlePreviewAsTraveler}
            style={[styles.previewPill, { borderColor: theme.colors.primary }]}
          >
            <AppIcon
              name="external-link"
              size={13}
              color={theme.colors.primary}
            />
            <Typography
              variant="caption"
              weight="bold"
              style={{ color: theme.colors.primary, marginLeft: 4 }}
            >
              Public View
            </Typography>
          </TouchableOpacity>
        </View>

        {/* Content */}
        {isLoading || !b ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Typography
              variant="body"
              style={{ color: theme.colors.textSecondary, marginTop: 12 }}
            >
              Fetching complete vendor details...
            </Typography>
          </View>
        ) : (
          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={[
              styles.modalScrollBody,
              { paddingBottom: insets.bottom + 90 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {/* Hero Card */}
            <GlassCard variant="subtle" padding="lg" style={styles.heroCard}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, marginRight: 10 }}>
                  <Typography
                    variant="h2"
                    weight="bold"
                    style={{ color: theme.colors.textPrimary }}
                  >
                    {b.businessName}
                  </Typography>
                  <View style={styles.badgeRow}>
                    <Badge label={b.category} variant="neutral" />
                    {b.subcategory ? (
                      <Badge label={b.subcategory} variant="neutral" />
                    ) : null}
                  </View>
                </View>
                <Badge
                  label={b.verificationStatus}
                  variant={isVerified ? 'verified' : 'warning'}
                />
              </View>

              {b.rejectionReason && !isVerified && (
                <View
                  style={[
                    styles.alertBox,
                    {
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      borderColor: 'rgba(239, 68, 68, 0.3)',
                    },
                  ]}
                >
                  <AppIcon name="alert-triangle" size={16} color="#EF4444" />
                  <View style={{ marginLeft: 8, flex: 1 }}>
                    <Typography
                      variant="caption"
                      weight="bold"
                      style={{ color: '#EF4444' }}
                    >
                      Previous Rejection Reason:
                    </Typography>
                    <Typography
                      variant="caption"
                      style={{ color: theme.colors.textPrimary }}
                    >
                      {b.rejectionReason}
                    </Typography>
                  </View>
                </View>
              )}
            </GlassCard>

            {/* Merchant / Vendor Profile */}
            <GlassCard variant="subtle" padding="md" style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <AppIcon name="user" size={18} color={theme.colors.primary} />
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
                  style={{ color: theme.colors.textSecondary, width: 95 }}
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
                  style={{ color: theme.colors.textSecondary, width: 95 }}
                >
                  Account Email:
                </Typography>
                <TouchableOpacity
                  onPress={() => handleEmail(vendor?.email || b.email)}
                  style={{
                    flex: 1,
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                >
                  <Typography
                    variant="caption"
                    weight="semibold"
                    style={{ color: theme.colors.primary, flex: 1 }}
                  >
                    {vendor?.email || b.email || 'Not provided'}
                  </Typography>
                  {(vendor?.email || b.email) && (
                    <AppIcon
                      name="mail"
                      size={14}
                      color={theme.colors.primary}
                    />
                  )}
                </TouchableOpacity>
              </View>

              <View style={styles.infoRow}>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary, width: 95 }}
                >
                  Direct Phone:
                </Typography>
                <TouchableOpacity
                  onPress={() => handleCall(vendor?.phone || b.phone)}
                  style={{
                    flex: 1,
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                >
                  <Typography
                    variant="caption"
                    weight="semibold"
                    style={{ color: theme.colors.primary, flex: 1 }}
                  >
                    {vendor?.phone || b.phone || 'Not provided'}
                  </Typography>
                  {(vendor?.phone || b.phone) && (
                    <AppIcon
                      name="phone"
                      size={14}
                      color={theme.colors.primary}
                    />
                  )}
                </TouchableOpacity>
              </View>

              {b.whatsapp || b.whatsappNumber ? (
                <View style={styles.infoRow}>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textSecondary, width: 95 }}
                  >
                    WhatsApp:
                  </Typography>
                  <TouchableOpacity
                    onPress={() =>
                      handleWhatsApp(b.whatsapp || b.whatsappNumber)
                    }
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}
                  >
                    <Typography
                      variant="caption"
                      weight="semibold"
                      style={{ color: '#10B981', flex: 1 }}
                    >
                      {b.whatsapp || b.whatsappNumber}
                    </Typography>
                    <AppIcon name="external-link" size={14} color="#10B981" />
                  </TouchableOpacity>
                </View>
              ) : null}

              <View style={styles.infoRow}>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary, width: 95 }}
                >
                  Merchant Status:
                </Typography>
                <Badge
                  label={vendor?.status || 'ACTIVE'}
                  variant={vendor?.status === 'ACTIVE' ? 'verified' : 'danger'}
                />
              </View>

              <View style={styles.infoRow}>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textSecondary, width: 95 }}
                >
                  Vendor ID:
                </Typography>
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textTertiary, flex: 1 }}
                >
                  {b.vendorId || vendor?.id || 'N/A'}
                </Typography>
              </View>
            </GlassCard>

            {/* Location & Contact */}
            <GlassCard variant="subtle" padding="md" style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <AppIcon
                  name="map-pin"
                  size={18}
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
                style={{ color: theme.colors.textPrimary, marginTop: 4 }}
              >
                {b.address || 'Address line not provided'}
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
                <View style={{ marginTop: 10 }}>
                  <Typography
                    variant="caption"
                    weight="bold"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    Business Description:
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
                  title="Open in Google Maps"
                  variant="outline"
                  size="sm"
                  onPress={handleOpenMaps}
                  style={{ flex: 1 }}
                />
                {(b.website || b.websiteUrl) && (
                  <Button
                    title="Visit Website"
                    variant="outline"
                    size="sm"
                    onPress={() => handleWebsite(b.website || b.websiteUrl)}
                    style={{ flex: 1 }}
                  />
                )}
              </View>
            </GlassCard>

            {/* Uploaded Media & Storefront Gallery */}
            <GlassCard variant="subtle" padding="md" style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <AppIcon name="image" size={18} color={theme.colors.primary} />
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary, marginLeft: 8 }}
                >
                  Media & Storefront Uploads ({b.media?.length || 0})
                </Typography>
              </View>

              {!b.media || b.media.length === 0 ? (
                <Typography
                  variant="caption"
                  style={{ color: theme.colors.textTertiary, marginTop: 8 }}
                >
                  No media uploaded by this vendor yet.
                </Typography>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.mediaRow}
                >
                  {b.media.map(m => (
                    <View key={m.id} style={styles.mediaThumbContainer}>
                      <Image
                        source={{ uri: m.url }}
                        style={styles.mediaThumb}
                        resizeMode="cover"
                      />
                      <View style={styles.mediaBadge}>
                        <Typography
                          variant="caption"
                          weight="bold"
                          style={{ color: '#fff', fontSize: 10 }}
                        >
                          {m.mediaType?.toUpperCase()}
                        </Typography>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              )}
            </GlassCard>

            {/* Published Services */}
            <GlassCard variant="subtle" padding="md" style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <AppIcon
                  name="package"
                  size={18}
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
                <View
                  style={[
                    styles.alertBox,
                    {
                      backgroundColor: 'rgba(234, 179, 8, 0.1)',
                      borderColor: 'rgba(234, 179, 8, 0.3)',
                      marginTop: 8,
                    },
                  ]}
                >
                  <AppIcon name="alert-triangle" size={16} color="#EAB308" />
                  <Typography
                    variant="caption"
                    style={{
                      color: theme.colors.textPrimary,
                      marginLeft: 8,
                      flex: 1,
                    }}
                  >
                    Vendor has not listed any services yet. A business cannot
                    receive traveler bookings until services are configured.
                  </Typography>
                </View>
              ) : (
                <View style={{ gap: 8, marginTop: 8 }}>
                  {services.map(s => {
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
                            Type: {s.serviceType || 'Standard'}{' '}
                            {s.capacity ? `· Capacity: ${s.capacity}` : ''}
                          </Typography>
                          {s.description ? (
                            <Typography
                              variant="caption"
                              numberOfLines={2}
                              style={{
                                color: theme.colors.textTertiary,
                                marginTop: 2,
                              }}
                            >
                              {s.description}
                            </Typography>
                          ) : null}
                        </View>
                        <View style={{ alignItems: 'flex-end', marginLeft: 8 }}>
                          <Typography
                            variant="body"
                            weight="bold"
                            style={{ color: theme.colors.primary }}
                          >
                            {formatCurrency(price / 100, s.currency || 'INR')}
                          </Typography>
                          <Badge
                            label={
                              s.isAvailable !== false
                                ? 'Available'
                                : 'Unavailable'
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
                <Typography
                  variant="body"
                  weight="bold"
                  style={{ color: theme.colors.textPrimary, marginBottom: 8 }}
                >
                  Active Offers & Deals ({offers.length})
                </Typography>
                <View style={{ gap: 6 }}>
                  {offers.map(o => (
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
                        label={o.status?.toUpperCase()}
                        variant="verified"
                      />
                    </View>
                  ))}
                </View>
              </GlassCard>
            )}
          </ScrollView>
        )}

        {/* Sticky Action Footer */}
        {b && (
          <View
            style={[
              styles.modalFooter,
              {
                paddingBottom: insets.bottom + 12,
                backgroundColor: theme.colors.surface,
                borderTopColor: theme.colors.borderLight,
              },
            ]}
          >
            {!isVerified ? (
              <View style={styles.actionRow}>
                <Button
                  title="Reject / Request Changes"
                  variant="danger"
                  size="md"
                  disabled={isVerifying}
                  onPress={() => {
                    onVerify(b.id, 'REJECTED');
                  }}
                  style={{ flex: 1 }}
                />
                <Button
                  title={isVerifying ? 'Verifying...' : 'Approve & Verify'}
                  variant="primary"
                  size="md"
                  loading={isVerifying}
                  onPress={() => {
                    onVerify(b.id, 'VERIFIED');
                  }}
                  style={{ flex: 1 }}
                />
              </View>
            ) : (
              <View style={styles.actionRow}>
                <Button
                  title="Revoke Verification"
                  variant="danger"
                  size="md"
                  disabled={isVerifying}
                  onPress={() => {
                    onVerify(b.id, 'REJECTED');
                  }}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Re-verify Business"
                  variant="primary"
                  size="md"
                  loading={isVerifying}
                  onPress={() => {
                    onVerify(b.id, 'VERIFIED');
                  }}
                  style={{ flex: 1 }}
                />
              </View>
            )}
          </View>
        )}
      </View>
    </Modal>
  );
}

// ============================================================================
// Vendor Profile Inspection Modal
// ============================================================================
interface VendorModalProps {
  vendor: VendorProfile | null;
  visible: boolean;
  onClose: () => void;
  businesses: Business[];
  onInspectBusiness: (bizId: string) => void;
  onSuspendVendor: (id: string) => void;
}

function AdminVendorInspectModal({
  vendor,
  visible,
  onClose,
  businesses,
  onInspectBusiness,
  onSuspendVendor,
}: VendorModalProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  if (!vendor) return null;

  const vendorBusinesses = businesses.filter(b => b.vendorId === vendor.id);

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
        <View
          style={[
            styles.modalHeader,
            {
              paddingTop: Platform.OS === 'ios' ? insets.top + 8 : 16,
              borderBottomColor: theme.colors.borderLight,
            },
          ]}
        >
          <TouchableOpacity onPress={onClose} style={styles.modalCloseBtn}>
            <AppIcon name="x" size={22} color={theme.colors.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1, marginHorizontal: 12 }}>
            <Typography
              variant="body"
              weight="bold"
              style={{ color: theme.colors.textPrimary }}
            >
              Vendor Merchant Profile
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary }}
            >
              Registered merchant details & portfolio
            </Typography>
          </View>
        </View>

        <ScrollView
          style={styles.modalScroll}
          contentContainerStyle={[
            styles.modalScrollBody,
            { paddingBottom: insets.bottom + 40 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <GlassCard variant="subtle" padding="lg" style={styles.heroCard}>
            <View style={styles.rowBetween}>
              <Typography
                variant="h2"
                weight="bold"
                style={{ color: theme.colors.textPrimary }}
              >
                {vendor.name}
              </Typography>
              <Badge
                label={vendor.status}
                variant={vendor.status === 'ACTIVE' ? 'verified' : 'danger'}
              />
            </View>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary, marginTop: 4 }}
            >
              Account Email: {vendor.email}
            </Typography>
            {vendor.phone && (
              <Typography
                variant="caption"
                style={{ color: theme.colors.textSecondary, marginTop: 2 }}
              >
                Phone: {vendor.phone}
              </Typography>
            )}
            {vendor.createdAt && (
              <Typography
                variant="caption"
                style={{ color: theme.colors.textTertiary, marginTop: 2 }}
              >
                Member Since: {formatDate(vendor.createdAt)}
              </Typography>
            )}
          </GlassCard>

          <Typography
            variant="body"
            weight="bold"
            style={{ color: theme.colors.textPrimary, marginVertical: 12 }}
          >
            Registered Businesses ({vendorBusinesses.length})
          </Typography>

          {vendorBusinesses.length === 0 ? (
            <Typography
              variant="caption"
              style={{ color: theme.colors.textTertiary }}
            >
              No businesses currently associated with this vendor profile.
            </Typography>
          ) : (
            <View style={{ gap: 10 }}>
              {vendorBusinesses.map(b => (
                <GlassCard
                  key={b.id}
                  variant="subtle"
                  padding="md"
                  style={styles.card}
                >
                  <View style={styles.rowBetween}>
                    <Typography
                      variant="body"
                      weight="bold"
                      style={{ color: theme.colors.textPrimary }}
                    >
                      {b.businessName}
                    </Typography>
                    <Badge
                      label={b.verificationStatus}
                      variant={
                        b.verificationStatus?.toUpperCase() === 'VERIFIED'
                          ? 'verified'
                          : 'warning'
                      }
                    />
                  </View>
                  <Typography
                    variant="caption"
                    style={{ color: theme.colors.textSecondary, marginTop: 4 }}
                  >
                    Category: {b.category} · City: {b.city}
                  </Typography>
                  <Button
                    title="Inspect Full Details"
                    variant="outline"
                    size="sm"
                    onPress={() => {
                      onClose();
                      onInspectBusiness(b.id);
                    }}
                    style={{ marginTop: 8 }}
                  />
                </GlassCard>
              ))}
            </View>
          )}

          {vendor.status === 'ACTIVE' && (
            <Button
              title="Suspend Merchant Account"
              variant="danger"
              size="md"
              onPress={() => {
                onClose();
                onSuspendVendor(vendor.id);
              }}
              style={{ marginTop: 24 }}
            />
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

// ============================================================================
// Main Admin Portal Screen
// ============================================================================
export default function AdminPortalScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState<'VERIFY' | 'MEDIA' | 'VENDORS'>(
    'VERIFY',
  );
  const [selectedInspectBusinessId, setSelectedInspectBusinessId] = useState<
    string | null
  >(null);
  const [selectedInspectVendor, setSelectedInspectVendor] =
    useState<VendorProfile | null>(null);

  const [rejectDialogVisible, setRejectDialogVisible] = useState(false);
  const [rejectBusinessId, setRejectBusinessId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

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
  } = useAdminVendors(1);

  const verifyMutation = useVerifyBusiness();
  const reviewMediaMutation = useReviewMedia();
  const suspendVendorMutation = useSuspendVendor();

  const handleVerify = async (id: string, status: 'VERIFIED' | 'REJECTED') => {
    if (status === 'REJECTED') {
      setRejectBusinessId(id);
      setRejectReason('');
      setRejectDialogVisible(true);
      return;
    }
    try {
      await verifyMutation.mutateAsync({ id, status });
      refetchBiz();
      Alert.alert(
        'Success',
        'Business has been verified and published to marketplace.',
      );
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Verification update failed.');
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectBusinessId) return;
    const reason =
      rejectReason.trim() ||
      'Business documentation or details could not be verified';
    try {
      await verifyMutation.mutateAsync({
        id: rejectBusinessId,
        status: 'REJECTED',
        rejectionReason: reason,
      });
      setRejectDialogVisible(false);
      setRejectBusinessId(null);
      setRejectReason('');
      refetchBiz();
      Alert.alert(
        'Notice',
        'Business marked as rejected with reason recorded.',
      );
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Verification rejection failed.');
    }
  };

  const handleReviewMedia = async (
    id: string,
    status: 'APPROVED' | 'REJECTED',
  ) => {
    try {
      await reviewMediaMutation.mutateAsync({ id, status });
      refetchMedia();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Media moderation failed.');
    }
  };

  const handleSuspendVendor = async (id: string) => {
    try {
      await suspendVendorMutation.mutateAsync(id);
      refetchVendors();
      Alert.alert('Success', 'Merchant account suspended.');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Vendor suspension failed.');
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
              Admin Operations
            </Typography>
            <Typography
              variant="caption"
              style={{ color: theme.colors.textSecondary }}
            >
              Trust, verification & marketplace integrity
            </Typography>
          </View>
        </View>

        {/* Tab Selector */}
        <View style={styles.tabsRow}>
          {(['VERIFY', 'MEDIA', 'VENDORS'] as const).map(tab => {
            const isSelected = activeTab === tab;
            const count =
              tab === 'VERIFY'
                ? businesses.length
                : tab === 'MEDIA'
                  ? mediaQueue.length
                  : vendors.length;

            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[
                  styles.tabChip,
                  {
                    backgroundColor: isSelected
                      ? theme.colors.primary
                      : 'transparent',
                    borderColor: isSelected
                      ? theme.colors.primary
                      : theme.colors.borderLight,
                  },
                ]}
              >
                <Typography
                  variant="caption"
                  weight={isSelected ? 'bold' : 'normal'}
                  style={{
                    color: isSelected
                      ? theme.colors.textInverse
                      : theme.colors.textSecondary,
                  }}
                >
                  {tab === 'VERIFY'
                    ? `Businesses (${count})`
                    : tab === 'MEDIA'
                      ? `Media Queue (${count})`
                      : `Vendors (${count})`}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={[
            styles.scrollBody,
            { paddingBottom: insets.bottom + 40 },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={
                activeTab === 'VERIFY'
                  ? isRefetchingBiz
                  : activeTab === 'MEDIA'
                    ? isRefetchingMedia
                    : isRefetchingVendors
              }
              onRefresh={() => {
                if (activeTab === 'VERIFY') refetchBiz();
                else if (activeTab === 'MEDIA') refetchMedia();
                else refetchVendors();
              }}
            />
          }
        >
          {/* Businesses Tab */}
          {activeTab === 'VERIFY' && (
            <View style={{ gap: 10 }}>
              {businesses.length === 0 ? (
                <Typography
                  variant="caption"
                  style={{
                    color: theme.colors.textTertiary,
                    textAlign: 'center',
                    marginTop: 30,
                  }}
                >
                  No pending business verifications.
                </Typography>
              ) : (
                businesses.map(b => {
                  const isVerified =
                    b.verificationStatus?.toUpperCase() === 'VERIFIED';
                  const vendor = vendors.find(v => v.id === b.vendorId);

                  return (
                    <TouchableOpacity
                      key={b.id}
                      activeOpacity={0.85}
                      onPress={() => setSelectedInspectBusinessId(b.id)}
                    >
                      <GlassCard
                        variant="subtle"
                        padding="md"
                        style={styles.card}
                      >
                        <View style={styles.rowBetween}>
                          <View style={{ flex: 1, marginRight: 8 }}>
                            <Typography
                              variant="body"
                              weight="bold"
                              style={{ color: theme.colors.textPrimary }}
                            >
                              {b.businessName}
                            </Typography>
                            <Typography
                              variant="caption"
                              style={{
                                color: theme.colors.textSecondary,
                                marginTop: 2,
                              }}
                            >
                              Category: {b.category} · City: {b.city}
                            </Typography>
                            {vendor && (
                              <Typography
                                variant="caption"
                                style={{
                                  color: theme.colors.textTertiary,
                                  marginTop: 2,
                                }}
                              >
                                Owner: {vendor.name} ({vendor.email})
                              </Typography>
                            )}
                          </View>
                          <Badge
                            label={b.verificationStatus}
                            variant={isVerified ? 'verified' : 'warning'}
                          />
                        </View>

                        {b.rejectionReason && !isVerified && (
                          <Typography
                            variant="caption"
                            numberOfLines={1}
                            style={{ color: '#EF4444', marginTop: 4 }}
                          >
                            Reason: {b.rejectionReason}
                          </Typography>
                        )}

                        <View style={styles.actionRow}>
                          <Button
                            title="Inspect Details"
                            variant="outline"
                            size="sm"
                            onPress={() => setSelectedInspectBusinessId(b.id)}
                            style={{ flex: 1 }}
                          />
                          {!isVerified ? (
                            <>
                              <Button
                                title="Reject"
                                variant="danger"
                                size="sm"
                                onPress={() => handleVerify(b.id, 'REJECTED')}
                                style={{ flex: 1 }}
                              />
                              <Button
                                title="Verify"
                                variant="primary"
                                size="sm"
                                onPress={() => handleVerify(b.id, 'VERIFIED')}
                                style={{ flex: 1 }}
                              />
                            </>
                          ) : (
                            <Button
                              title="Revoke"
                              variant="danger"
                              size="sm"
                              onPress={() => handleVerify(b.id, 'REJECTED')}
                              style={{ width: 80 }}
                            />
                          )}
                        </View>
                      </GlassCard>
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          )}

          {/* Media Queue Tab */}
          {activeTab === 'MEDIA' && (
            <View style={{ gap: 10 }}>
              {mediaQueue.length === 0 ? (
                <Typography
                  variant="caption"
                  style={{
                    color: theme.colors.textTertiary,
                    textAlign: 'center',
                    marginTop: 30,
                  }}
                >
                  Media queue clean. All uploads reviewed!
                </Typography>
              ) : (
                mediaQueue.map(m => (
                  <GlassCard
                    key={m.id}
                    variant="subtle"
                    padding="md"
                    style={styles.card}
                  >
                    <View style={styles.rowBetween}>
                      <Typography
                        variant="caption"
                        style={{ color: theme.colors.textSecondary }}
                      >
                        Type: {m.mediaType}
                      </Typography>
                      <Badge label={m.moderationStatus} variant="warning" />
                    </View>
                    <Typography
                      variant="caption"
                      numberOfLines={1}
                      style={{ color: theme.colors.textTertiary, marginTop: 4 }}
                    >
                      URL: {m.url}
                    </Typography>

                    {m.url ? (
                      <Image
                        source={{ uri: m.url }}
                        style={styles.mediaPreview}
                        resizeMode="cover"
                      />
                    ) : null}

                    <View style={styles.actionRow}>
                      <Button
                        title="Reject / Hide"
                        variant="danger"
                        size="sm"
                        onPress={() => handleReviewMedia(m.id, 'REJECTED')}
                        style={{ flex: 1 }}
                      />
                      <Button
                        title="Approve Media"
                        variant="primary"
                        size="sm"
                        onPress={() => handleReviewMedia(m.id, 'APPROVED')}
                        style={{ flex: 1 }}
                      />
                    </View>
                  </GlassCard>
                ))
              )}
            </View>
          )}

          {/* Vendors Tab */}
          {activeTab === 'VENDORS' && (
            <View style={{ gap: 10 }}>
              {vendors.length === 0 ? (
                <Typography
                  variant="caption"
                  style={{
                    color: theme.colors.textTertiary,
                    textAlign: 'center',
                    marginTop: 30,
                  }}
                >
                  No registered vendor profiles found.
                </Typography>
              ) : (
                vendors.map(v => (
                  <TouchableOpacity
                    key={v.id}
                    activeOpacity={0.85}
                    onPress={() => setSelectedInspectVendor(v)}
                  >
                    <GlassCard
                      variant="subtle"
                      padding="md"
                      style={styles.card}
                    >
                      <View style={styles.rowBetween}>
                        <Typography
                          variant="body"
                          weight="bold"
                          style={{ color: theme.colors.textPrimary }}
                        >
                          {v.name}
                        </Typography>
                        <Badge
                          label={v.status}
                          variant={
                            v.status === 'ACTIVE' ? 'verified' : 'danger'
                          }
                        />
                      </View>
                      <Typography
                        variant="caption"
                        style={{
                          color: theme.colors.textSecondary,
                          marginTop: 4,
                        }}
                      >
                        {v.email} {v.phone ? `· ${v.phone}` : ''}
                      </Typography>

                      <View style={styles.actionRow}>
                        <Button
                          title="View Merchant Profile"
                          variant="outline"
                          size="sm"
                          onPress={() => setSelectedInspectVendor(v)}
                          style={{ flex: 1 }}
                        />
                        {v.status === 'ACTIVE' && (
                          <Button
                            title="Suspend"
                            variant="danger"
                            size="sm"
                            onPress={() => handleSuspendVendor(v.id)}
                            style={{ width: 90 }}
                          />
                        )}
                      </View>
                    </GlassCard>
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}
        </ScrollView>

        {/* Business & Vendor Inspector Modal */}
        <AdminBusinessInspectModal
          businessId={selectedInspectBusinessId}
          visible={!!selectedInspectBusinessId}
          onClose={() => setSelectedInspectBusinessId(null)}
          onVerify={handleVerify}
          vendors={vendors}
          isVerifying={verifyMutation.isPending}
        />

        {/* Vendor Inspection Modal */}
        <AdminVendorInspectModal
          vendor={selectedInspectVendor}
          visible={!!selectedInspectVendor}
          onClose={() => setSelectedInspectVendor(null)}
          businesses={businesses}
          onInspectBusiness={bizId => setSelectedInspectBusinessId(bizId)}
          onSuspendVendor={handleSuspendVendor}
        />

        {/* Rejection Dialog with Reasons */}
        <Dialog
          visible={rejectDialogVisible}
          onClose={() => setRejectDialogVisible(false)}
          title="Reject / Revoke Business"
          description="Provide a clear explanation explaining why this business cannot be verified or why approval is revoked. This reason is recorded for the vendor."
          primaryAction={{
            label: 'Confirm Reject',
            variant: 'danger',
            loading: verifyMutation.isPending,
            onPress: handleConfirmReject,
          }}
          secondaryAction={{
            label: 'Cancel',
            onPress: () => setRejectDialogVisible(false),
          }}
        >
          <View style={{ marginTop: 12 }}>
            <Input
              label="Rejection Reason"
              placeholder="e.g., Incomplete storefront images, invalid license, or unverified address..."
              value={rejectReason}
              onChangeText={setRejectReason}
              multiline
              numberOfLines={3}
            />
          </View>
        </Dialog>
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
  backBtn: {
    padding: 6,
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
  },
  tabChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  content: {
    flex: 1,
  },
  scrollBody: {
    paddingHorizontal: 16,
  },
  card: {
    borderRadius: 16,
    marginBottom: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  mediaPreview: {
    width: '100%',
    height: 140,
    borderRadius: 10,
    marginTop: 8,
  },

  // Modal Styles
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
  modalCloseBtn: {
    padding: 6,
  },
  previewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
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
    gap: 6,
    marginTop: 6,
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 10,
  },
  sectionCard: {
    borderRadius: 16,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  mediaRow: {
    gap: 10,
    paddingVertical: 4,
  },
  mediaThumbContainer: {
    width: 120,
    height: 90,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  mediaThumb: {
    width: '100%',
    height: '100%',
  },
  mediaBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  serviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  modalFooter: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
});

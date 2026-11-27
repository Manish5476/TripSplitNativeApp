import React, { useState } from 'react';
import { View, Text, Modal, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../../../providers/ThemeProvider';
import {
  ChecklistRow,
  SectionHeader,
  SegmentedTabs,
  SegmentedTabItem,
} from '../../../../../components/ui';
import AppIcon from '../../../../../components/common/AppIcon';

export type VendorManageTabKey =
  | 'OVERVIEW'
  | 'PROFILE'
  | 'SERVICES'
  | 'PHOTOS'
  | 'AVAILABILITY'
  | 'OFFERS'
  | 'REVIEWS'
  | 'BOOKINGS'
  | 'LEADS'
  | 'SETTINGS';

interface BusinessManageTabsProps {
  activeTab: VendorManageTabKey;
  onSelectTab: (tab: VendorManageTabKey) => void;
  counts: {
    services?: number;
    offers?: number;
    photos?: number;
    reviews?: number;
    bookings?: number;
    reservations?: number;
    leads?: number;
  };
  onPreviewAsTraveler?: () => void;
}

export function BusinessManageTabs({
  activeTab,
  onSelectTab,
  counts,
  onPreviewAsTraveler,
}: BusinessManageTabsProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryTabs: SegmentedTabItem<VendorManageTabKey>[] = [
    { key: 'OVERVIEW', label: 'Overview' },
    { key: 'PROFILE', label: 'Profile' },
    { key: 'SERVICES', label: 'Services', count: counts.services },
    { key: 'PHOTOS', label: 'Photos', count: counts.photos },
    { key: 'AVAILABILITY', label: 'Availability' },
    { key: 'OFFERS', label: 'Offers', count: counts.offers },
    { key: 'REVIEWS', label: 'Reviews', count: counts.reviews },
    { key: 'SETTINGS', label: 'Settings' },
  ];

  const moreSections: Array<{
    key: VendorManageTabKey;
    label: string;
    subtitle: string;
  }> = [
    {
      key: 'BOOKINGS',
      label: 'Booking Requests',
      subtitle: `${counts.bookings ?? 0} pending request(s)`,
    },
    {
      key: 'AVAILABILITY',
      label: 'Availability & Calendar',
      subtitle: 'Block dates & set custom seasonal pricing',
    },
    {
      key: 'LEADS',
      label: 'Traveler Activity & Leads',
      subtitle: `${counts.leads ?? 0} call, WhatsApp & direction clicks`,
    },
    {
      key: 'REVIEWS',
      label: 'Reviews & Replies',
      subtitle: `${counts.reviews ?? 0} published review(s)`,
    },
    {
      key: 'SETTINGS',
      label: 'Business Settings',
      subtitle: 'Pause business, hours & verification',
    },
  ];

  return (
    <>
      <View style={styles.container}>
        <SegmentedTabs<VendorManageTabKey>
          tabs={primaryTabs}
          activeKey={activeTab}
          onChange={onSelectTab}
          moreLabel="More"
          onMorePress={() => setMoreOpen(true)}
        />
      </View>

      <Modal
        visible={moreOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setMoreOpen(false)}
      >
        <Pressable
          style={[styles.overlay, { backgroundColor: theme.colors.overlay }]}
          onPress={() => setMoreOpen(false)}
        >
          <Pressable
            onPress={() => {}}
            style={[
              styles.sheet,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                paddingBottom: Math.max(insets.bottom, 16) + 8,
              },
            ]}
          >
            <View
              style={[
                styles.grabber,
                { backgroundColor: theme.colors.borderStrong },
              ]}
            />
            <View style={styles.sheetHeaderRow}>
              <SectionHeader
                title="More Sections"
                subtitle="Jump straight to any business tool"
                style={{ flex: 1, marginBottom: 0 }}
              />
              <Pressable
                onPress={() => setMoreOpen(false)}
                hitSlop={8}
                style={[
                  styles.closeBtn,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <AppIcon name="x" size={16} color={theme.colors.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.sheetList}>
              {moreSections.map((sec, idx) => (
                <ChecklistRow
                  key={sec.key}
                  completed={activeTab === sec.key}
                  label={sec.label}
                  subtitle={sec.subtitle}
                  actionLabel={activeTab === sec.key ? 'Active' : 'Open'}
                  onPress={() => {
                    setMoreOpen(false);
                    onSelectTab(sec.key);
                  }}
                  showDivider={
                    idx < moreSections.length - 1 || !!onPreviewAsTraveler
                  }
                />
              ))}

              {onPreviewAsTraveler && (
                <ChecklistRow
                  label="Preview as Traveler"
                  subtitle="See how travelers view your public business page"
                  actionLabel="Open"
                  onPress={() => {
                    setMoreOpen(false);
                    onPreviewAsTraveler();
                  }}
                />
              )}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetList: {
    marginTop: 4,
  },
});

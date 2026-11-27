import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../../../providers/ThemeProvider';
import {
  BottomSheet,
  ChecklistRow,
  SegmentedTabs,
  SegmentedTabItem,
} from '../../../../../components/ui';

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

      <BottomSheet
        visible={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="More Sections"
        subtitle="Jump straight to any business tool"
        snapPoints={['65%', '85%']}
        scrollable
        testID="business-manage-more-sheet"
      >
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
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  sheetList: {
    marginTop: 4,
    paddingBottom: 12,
  },
});

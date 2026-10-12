import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { radius, shadow } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import AppIcon from '../../common/AppIcon';

const ITINERARY_DAYS = [
  {
    day: 'Day 1',
    theme: 'Arrival & Old City Exploration',
    activities: [
      {
        time: '09:00 AM',
        title: 'Breakfast & Chai at Local Street Cafe',
        payer: 'Manish',
        cost: '₹650',
      },
      {
        time: '11:30 AM',
        title: 'Historic Fort & Palace Heritage Walk',
        payer: 'Rahul',
        cost: '₹1,200',
      },
      {
        time: '08:00 PM',
        title: 'Rooftop Dinner & Folk Music',
        payer: 'Nehal',
        cost: '₹2,800',
      },
    ],
  },
  {
    day: 'Day 2',
    theme: 'Coastal Trail & Sunset Camp',
    activities: [
      {
        time: '08:30 AM',
        title: 'Scooter Rental & Fuel across crew',
        payer: 'Rahul',
        cost: '₹1,600',
      },
      {
        time: '01:00 PM',
        title: 'Seafood Shack Lunch by the Beach',
        payer: 'Manish',
        cost: '₹3,200',
      },
      {
        time: '06:00 PM',
        title: 'Sunset Kayaking & Campfire Snacks',
        payer: 'Nehal',
        cost: '₹1,950',
      },
    ],
  },
];

export function ItineraryShowcase() {
  const { isDesktop, isTablet, isWide } = useResponsive();
  const [activeDay, setActiveDay] = useState(0);
  const isRowLayout = isDesktop || isWide;

  return (
    <View style={styles.sectionOuter} id="trip-planning">
      <View style={styles.sectionInner}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrow}>TRIP PLANNING & ITINERARY</Text>
          </View>
          <Text
            style={[
              styles.headline,
              isDesktop ? styles.headlineDesktop : styles.headlineMobile,
            ]}
          >
            Plan the trip.{'\n'}
            <Text style={styles.headlineAccent}>Enjoy the trip.</Text>
          </Text>
          <Text style={styles.subheadline}>
            Organize daily stops, stay bookings, shared rides, and meal spots in
            one collaborative timeline with all your friends.
          </Text>
        </View>

        {/* Editorial Layout: Real Travel Photography + TripSplit Itinerary UI */}
        <View
          style={[
            styles.editorialRow,
            isRowLayout && styles.editorialRowDesktop,
          ]}
        >
          {/* Left / Visual Anchor: High-Quality Travel Scene */}
          <View
            style={[styles.photoCol, isRowLayout && styles.photoColDesktop]}
          >
            <View style={styles.imageCard}>
              <Image
                source={{ uri: '/landing/planning-dest.jpg' }}
                style={styles.travelPhoto}
                resizeMode="cover"
                accessibilityLabel="Friends planning trip adventure on a scenic mountain journey"
              />
              <View style={styles.photoOverlayBadge}>
                <Text style={{ fontSize: 13 }}>📍</Text>
                <View>
                  <Text style={styles.photoBadgeTitle}>
                    Goa & Gokarna Roadtrip
                  </Text>
                  <Text style={styles.photoBadgeSub}>
                    4 Friends · 5 Days · 14 Shared Stops
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Right / Realistic Itinerary Product UI */}
          <View style={[styles.uiCol, isRowLayout && styles.uiColDesktop]}>
            <View style={styles.itineraryCard}>
              {/* Day Tabs */}
              <View style={styles.dayTabsRow}>
                {ITINERARY_DAYS.map((d, idx) => {
                  const active = idx === activeDay;
                  return (
                    <Pressable
                      key={d.day}
                      onPress={() => setActiveDay(idx)}
                      style={[
                        styles.dayTabBtn,
                        active && styles.dayTabBtnActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayTabText,
                          active && styles.dayTabTextActive,
                        ]}
                      >
                        {d.day}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Day Theme Title */}
              <View style={styles.dayHeader}>
                <Text style={styles.dayThemeTitle}>
                  {ITINERARY_DAYS[activeDay].theme}
                </Text>
                <View style={styles.syncBadge}>
                  <View style={styles.syncDot} />
                  <Text style={styles.syncBadgeText}>Shared Schedule</Text>
                </View>
              </View>

              {/* Activity Timeline List */}
              <View style={styles.activityList}>
                {ITINERARY_DAYS[activeDay].activities.map((act, index) => (
                  <View key={index} style={styles.activityItem}>
                    <View style={styles.timelineTrack}>
                      <View style={styles.timelineNode} />
                      {index <
                        ITINERARY_DAYS[activeDay].activities.length - 1 && (
                        <View style={styles.timelineConnector} />
                      )}
                    </View>
                    <View style={styles.activityContent}>
                      <View style={styles.activityTop}>
                        <Text style={styles.activityTime}>{act.time}</Text>
                        <Text style={styles.activityCost}>{act.cost}</Text>
                      </View>
                      <Text style={styles.activityTitle}>{act.title}</Text>
                      <View style={styles.activityMetaRow}>
                        <Text style={styles.activityPayer}>
                          Paid by {act.payer}
                        </Text>
                        <Text style={styles.activitySplitWith}>
                          • Split equally (3 friends)
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>

              {/* Collaborative Crew Footer */}
              <View style={styles.crewFooter}>
                <View style={styles.crewAvatars}>
                  {['M', 'R', 'N', 'S'].map((initial, i) => (
                    <View
                      key={i}
                      style={[
                        styles.crewAvatar,
                        {
                          backgroundColor: [
                            '#2563EB',
                            '#06B6D4',
                            '#8B5CF6',
                            '#10B981',
                          ][i],
                          marginLeft: i === 0 ? 0 : -8,
                        },
                      ]}
                    >
                      <Text style={styles.crewAvatarText}>{initial}</Text>
                    </View>
                  ))}
                </View>
                <Text style={styles.crewNote}>
                  Everyone can suggest & view stops live
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionOuter: {
    width: '100%',
    backgroundColor: '#FAFCFF',
    paddingVertical: 72,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  sectionInner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  header: {
    maxWidth: 720,
    marginBottom: 40,
  },
  eyebrowPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.pill,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(37, 99, 235, 0.15)',
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2563EB',
    letterSpacing: 0.8,
  },
  headline: {
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -1,
  },
  headlineMobile: {
    fontSize: 32,
    lineHeight: 38,
  },
  headlineDesktop: {
    fontSize: 44,
    lineHeight: 50,
  },
  headlineAccent: {
    color: '#2563EB',
  },
  subheadline: {
    fontSize: 16,
    lineHeight: 26,
    color: '#475569',
    marginTop: 14,
    maxWidth: 600,
  },
  editorialRow: {
    flexDirection: 'column',
    gap: 32,
  },
  editorialRowDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 40,
  },
  photoCol: {
    flex: 1,
  },
  photoColDesktop: {
    maxWidth: 560,
  },
  imageCard: {
    width: '100%',
    height: 420,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0F172A',
    ...shadow.card,
  },
  travelPhoto: {
    width: '100%',
    height: '100%',
  },
  photoOverlayBadge: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...shadow.soft,
  },
  photoBadgeTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  photoBadgeSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  uiCol: {
    flex: 1,
  },
  uiColDesktop: {
    maxWidth: 620,
  },
  itineraryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...shadow.card,
  },
  dayTabsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  dayTabBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: '#F1F5F9',
  },
  dayTabBtnActive: {
    backgroundColor: '#2563EB',
  },
  dayTabText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  dayTabTextActive: {
    color: '#FFFFFF',
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 18,
  },
  dayThemeTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    flex: 1,
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  syncDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  syncBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  activityList: {
    gap: 16,
  },
  activityItem: {
    flexDirection: 'row',
    gap: 14,
  },
  timelineTrack: {
    alignItems: 'center',
    width: 16,
  },
  timelineNode: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2563EB',
    borderWidth: 2,
    borderColor: '#EFF6FF',
    marginTop: 4,
  },
  timelineConnector: {
    flex: 1,
    width: 2,
    backgroundColor: '#E2E8F0',
    marginTop: 4,
  },
  activityContent: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.04)',
  },
  activityTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#2563EB',
  },
  activityCost: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  activityTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  activityMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  activityPayer: {
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '600',
  },
  activitySplitWith: {
    fontSize: 11.5,
    color: '#94A3B8',
  },
  crewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  crewAvatars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  crewAvatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  crewAvatarText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  crewNote: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
});

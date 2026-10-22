// src/components/trips/PlannerTab.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TextInput,
  RefreshControl,
  Alert,
  Modal,
  Pressable,
  Linking,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  LinearTransition,
  ZoomIn,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';

import { TripHero } from './planner/TripHero';
import { PremiumSegmentedTabs, TabItem } from './planner/PremiumSegmentedTabs';
import { PlannerProgressCard } from './planner/PlannerProgressCard';
import { BudgetSummaryCard } from './planner/BudgetSummaryCard';
import { FlightCard, HotelCard, TransportCard } from './planner/BookingCards';
import { ItineraryTimeline } from './planner/ItineraryTimeline';
import { PremiumWizardForm, FieldConfig } from './planner/WizardForms';
import {
  useTripReminders,
  useCreateBudgetReminder,
} from '../../hooks/useReminders';
import { useResponsive } from '../../hooks/useResponsive';
import { useTravelPlan, usePlanMutations } from '../../hooks/useTravelPlan';
import { useTravelerBookings } from '../../hooks/useLocal';
import { useTheme } from '../../providers/ThemeProvider';
import { tripsApi } from '../../services/api';
import { Theme } from '../../theme';
import { IContact, ITravelPlan } from '../../types/travelPlan.types';
import { haptics } from '../../utils/haptics';
import AppIcon from '../common/AppIcon';
import GlobalLoader from '../common/GlobalLoader';
import { Typography, Badge, GlassCard, IconButton, Button } from '../ui';
import { EmptyState } from '../ui/EmptyState';
import { InteractiveWrapper } from '../ui/InteractiveWrapper';
import { useAds } from '../../hooks/useAds';
import { TravelAffiliateCard } from '../ads/TravelAffiliateCard';

// ─── Tabs Definition ─────────────────────────────────────────────
const TABS: TabItem[] = [
  { id: 'Overview', label: 'Summary', icon: 'layout-dashboard' },
  { id: 'Itinerary', label: 'Itinerary', icon: 'calendar-days' },
  { id: 'Bookings', label: 'Bookings', icon: 'ticket' },
  { id: 'Packing', label: 'Packing & Tasks', icon: 'check-square' },
  { id: 'Contacts', label: 'Contacts', icon: 'phone' },
];

interface WizardConfig {
  title: string;
  icon: string;
  iconColor: string;
  fields: FieldConfig[];
  onSave: (values: Record<string, string>) => void;
  initialValues?: Record<string, string>;
}

// ─── Contact Helpers ──────────────────────────────────────────────
function getContactColor(type: string, theme: Theme): string {
  const map: Record<string, string> = {
    emergency: '#EF4444',
    insurance: '#3B82F6',
    hotel: '#F59E0B',
    embassy: '#8B5CF6',
    localEmergency: '#10B981',
  };
  return map[type] || theme.colors.textSecondary;
}

function getContactIcon(type: string): string {
  const map: Record<string, string> = {
    emergency: 'circle-alert',
    insurance: 'shield',
    hotel: 'home',
    embassy: 'flag',
    localEmergency: 'phone',
  };
  return map[type] || 'user';
}

function getContactTypeLabel(type: string): string {
  const map: Record<string, string> = {
    emergency: 'Emergency',
    insurance: 'Insurance',
    hotel: 'Hotel',
    embassy: 'Embassy',
    localEmergency: 'Local Emergency',
  };
  return map[type] || type;
}

function getCategoryConfig(category: string): { color: string; icon: string } {
  const map: Record<string, { color: string; icon: string }> = {
    Clothing: { color: '#3B82F6', icon: 'shirt' },
    Toiletries: { color: '#06B6D4', icon: 'sparkles' },
    Electronics: { color: '#8B5CF6', icon: 'smartphone' },
    Documents: { color: '#F59E0B', icon: 'file-text' },
    Health: { color: '#10B981', icon: 'heart-pulse' },
    'Health & Safety': { color: '#10B981', icon: 'heart-pulse' },
    General: { color: '#64748B', icon: 'package' },
    'Luxury Extras': { color: '#EC4899', icon: 'gem' },
    'Backpacking Gear': { color: '#F97316', icon: 'compass' },
    'Business Essentials': { color: '#6366F1', icon: 'briefcase' },
  };
  return map[category] || { color: '#64748B', icon: 'package' };
}

// ─── Premium Compact Section Header ──────────────────────────────
function SectionHeader({
  title,
  icon,
  iconColor,
  count,
  action,
}: {
  title: string;
  icon: string;
  iconColor: string;
  count?: number;
  action?: { label: string; onPress: () => void; icon?: string };
}) {
  const theme = useTheme();

  return (
    <View style={headerStyles(theme).container}>
      <View style={headerStyles(theme).left}>
        <View
          style={[
            headerStyles(theme).iconBox,
            {
              backgroundColor: `${iconColor}14`,
              borderColor: `${iconColor}24`,
            },
          ]}
        >
          <AppIcon name={icon as any} size={14} color={iconColor} />
        </View>
        <Text
          style={[
            headerStyles(theme).title,
            { color: theme.colors.textPrimary },
          ]}
        >
          {title}
        </Text>
        {count !== undefined && (
          <View
            style={[
              headerStyles(theme).countPill,
              { backgroundColor: `${iconColor}12` },
            ]}
          >
            <Text style={[headerStyles(theme).countText, { color: iconColor }]}>
              {count}
            </Text>
          </View>
        )}
      </View>
      {action && (
        <Pressable
          onPress={() => {
            haptics.light();
            action.onPress();
          }}
          style={({ pressed }) => [
            headerStyles(theme).actionBtn,
            {
              borderColor: `${iconColor}30`,
              backgroundColor: `${iconColor}10`,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <AppIcon
            name={(action.icon || 'plus') as any}
            size={12}
            color={iconColor}
          />
          <Text style={[headerStyles(theme).actionLabel, { color: iconColor }]}>
            {action.label}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

// ─── Booking Section Wrapper ─────────────────────────────────────
function BookingSection({
  title,
  icon,
  color,
  count,
  onAdd,
  children,
}: {
  title: string;
  icon: string;
  color: string;
  count: number;
  onAdd: () => void;
  children: React.ReactNode;
}) {
  return (
    <View style={{ gap: 10 }}>
      <SectionHeader
        title={title}
        icon={icon}
        iconColor={color}
        count={count}
        action={{ label: 'Add', onPress: onAdd }}
      />
      {children}
    </View>
  );
}

// ─── Compact Notion-Style Contact Card ───────────────────────────
function ContactCard({
  contact,
  onEdit,
  onDelete,
  onSetPrimary,
  showSetPrimary,
}: {
  contact: IContact;
  onEdit: () => void;
  onDelete: () => void;
  onSetPrimary: () => void;
  showSetPrimary: boolean;
}) {
  const theme = useTheme();
  const color = getContactColor(contact.type, theme);

  const handleCall = () => {
    if (contact.phone && contact.phone !== 'Not provided') {
      Linking.openURL(`tel:${contact.phone}`).catch(() => {});
    }
  };

  const handleEmail = () => {
    if (contact.email) {
      Linking.openURL(`mailto:${contact.email}`).catch(() => {});
    }
  };

  return (
    <Animated.View
      entering={FadeInDown.springify().damping(20)}
      layout={LinearTransition.springify()}
    >
      <View
        style={[
          contactStyles(theme).card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.isDark
              ? 'rgba(255, 255, 255, 0.07)'
              : 'rgba(0, 0, 0, 0.06)',
          },
        ]}
      >
        <View style={contactStyles(theme).mainRow}>
          {/* Avatar Icon */}
          <View
            style={[
              contactStyles(theme).avatar,
              { backgroundColor: `${color}14`, borderColor: `${color}28` },
            ]}
          >
            <AppIcon
              name={getContactIcon(contact.type) as any}
              size={15}
              color={color}
            />
          </View>

          {/* Contact Details */}
          <View style={contactStyles(theme).infoCol}>
            <View style={contactStyles(theme).nameRow}>
              <Text
                style={[
                  contactStyles(theme).nameText,
                  { color: theme.colors.textPrimary },
                ]}
                numberOfLines={1}
              >
                {contact.name}
              </Text>
              {contact.isPrimary && (
                <View style={contactStyles(theme).primaryPill}>
                  <Text style={contactStyles(theme).primaryText}>PRIMARY</Text>
                </View>
              )}
            </View>

            <View style={contactStyles(theme).typeRow}>
              <Text style={[contactStyles(theme).typeText, { color }]}>
                {getContactTypeLabel(contact.type).toUpperCase()}
              </Text>
              {contact.relation ? (
                <Text
                  style={[
                    contactStyles(theme).relationText,
                    { color: theme.colors.textTertiary },
                  ]}
                >
                  · {contact.relation}
                </Text>
              ) : null}
              {contact.provider ? (
                <Text
                  style={[
                    contactStyles(theme).relationText,
                    { color: theme.colors.textTertiary },
                  ]}
                >
                  · {contact.provider}
                </Text>
              ) : null}
            </View>
          </View>

          {/* Micro Actions */}
          <View style={contactStyles(theme).actionGroup}>
            {showSetPrimary && (
              <Pressable
                onPress={() => {
                  haptics.light();
                  onSetPrimary();
                }}
                style={contactStyles(theme).iconBtn}
                hitSlop={6}
              >
                <AppIcon
                  name="star"
                  size={13}
                  color={theme.colors.textTertiary}
                />
              </Pressable>
            )}
            <Pressable
              onPress={() => {
                haptics.light();
                onEdit();
              }}
              style={contactStyles(theme).iconBtn}
              hitSlop={6}
            >
              <AppIcon
                name="edit-2"
                size={13}
                color={theme.colors.textSecondary}
              />
            </Pressable>
            <Pressable
              onPress={() => {
                haptics.light();
                onDelete();
              }}
              style={contactStyles(theme).iconBtn}
              hitSlop={6}
            >
              <AppIcon name="trash-2" size={13} color={theme.colors.danger} />
            </Pressable>
          </View>
        </View>

        {/* Contact Links Strip */}
        {(contact.phone ||
          contact.email ||
          contact.address ||
          contact.policyNo) && (
          <View
            style={[
              contactStyles(theme).detailsStrip,
              {
                borderTopColor: theme.isDark
                  ? 'rgba(255, 255, 255, 0.05)'
                  : 'rgba(0, 0, 0, 0.04)',
              },
            ]}
          >
            {!!contact.phone && contact.phone !== 'Not provided' && (
              <Pressable
                onPress={handleCall}
                style={contactStyles(theme).linkPill}
              >
                <AppIcon
                  name="phone"
                  size={11}
                  color={theme.colors.textSecondary}
                />
                <Text
                  style={[
                    contactStyles(theme).linkText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {contact.phone}
                </Text>
              </Pressable>
            )}

            {!!contact.email && (
              <Pressable
                onPress={handleEmail}
                style={contactStyles(theme).linkPill}
              >
                <AppIcon
                  name="mail"
                  size={11}
                  color={theme.colors.textSecondary}
                />
                <Text
                  style={[
                    contactStyles(theme).linkText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {contact.email}
                </Text>
              </Pressable>
            )}

            {!!contact.policyNo && (
              <View style={contactStyles(theme).linkPill}>
                <AppIcon
                  name="file-text"
                  size={11}
                  color={theme.colors.textTertiary}
                />
                <Text
                  style={[
                    contactStyles(theme).linkText,
                    { color: theme.colors.textTertiary },
                  ]}
                >
                  Policy: {contact.policyNo}
                </Text>
              </View>
            )}

            {!!contact.address && (
              <View style={contactStyles(theme).linkPill}>
                <AppIcon
                  name="map-pin"
                  size={11}
                  color={theme.colors.textTertiary}
                />
                <Text
                  style={[
                    contactStyles(theme).linkText,
                    { color: theme.colors.textTertiary },
                  ]}
                  numberOfLines={1}
                >
                  {contact.address}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </Animated.View>
  );
}

// ─── Main Component Props ────────────────────────────────────────
interface PlannerTabProps {
  tripId: string;
  showHero?: boolean;
  initialTab?: string;
  scrollEnabled?: boolean;
  hideSideColumn?: boolean;
}

export default function PlannerTab({
  tripId,
  showHero = false,
  initialTab = 'Itinerary',
  scrollEnabled = false,
  hideSideColumn = false,
}: PlannerTabProps) {
  const theme = useTheme();
  const { isDesktop, isTablet } = useResponsive();
  const { isAdFree } = useAds();

  // ─── Data Queries ──────────────────────────────────────────────
  const { data: tripRes } = useQuery({
    queryKey: ['trip', tripId],
    queryFn: () => tripsApi.getTrip(tripId),
  });
  const trip = (tripRes?.data as any)?.trip || (tripRes?.data as any);

  const { data: plan, isLoading, refetch } = useTravelPlan(tripId);
  const { data: tripReminders = [], isLoading: isLoadingReminders } =
    useTripReminders(tripId);
  const {
    updatePlan,
    updateBudget,
    addChecklistItem,
    updateChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
    addItineraryDay,
    updateItineraryDay,
    deleteItineraryDay,
    generateItinerary,
    addFlight,
    updateFlight,
    deleteFlight,
    addHotel,
    updateHotel,
    deleteHotel,
    addTransport,
    updateTransport,
    deleteTransport,
    addPackingItem,
    togglePackingItem,
    deletePackingItem,
    initializePackingList,
    addContact,
    updateContact,
    deleteContact,
    setPrimaryContact,
    activateTrip,
    isMutating,
  } = usePlanMutations(tripId);

  const { mutate: createBudgetReminder } = useCreateBudgetReminder();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [wizardConfig, setWizardConfig] = useState<WizardConfig | null>(null);
  const [notesText, setNotesText] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [showActivationModal, setShowActivationModal] = useState(false);
  const [editingContact, setEditingContact] = useState<IContact | null>(null);
  const [selectedDayFilter, setSelectedDayFilter] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (plan?.notes !== undefined) setNotesText(plan.notes);
  }, [plan?.notes]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    haptics.light();
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Data extraction
  const checkItems = plan?.checklist || [];
  const checkDone = checkItems.filter((i: any) => i.checked).length;
  const checkProgress =
    checkItems.length > 0
      ? Math.round((checkDone / checkItems.length) * 100)
      : 0;

  const packingCategories = plan?.packingList || [];
  let packTotal = 0,
    packDone = 0;
  packingCategories.forEach((cat: any) => {
    packTotal += cat.items?.length || 0;
    packDone += cat.items?.filter((i: any) => i.checked).length || 0;
  });
  const packProgress =
    packTotal > 0 ? Math.round((packDone / packTotal) * 100) : 0;

  const budget = plan?.budgetOverview || {
    total: 0,
    spent: 0,
    currency: 'INR',
    flights: 0,
    accommodation: 0,
    transport: 0,
    food: 0,
    activities: 0,
    shopping: 0,
    miscellaneous: 0,
  };

  const contacts = plan?.importantContacts || [];
  const flights = plan?.flightDetails || [];
  const hotels = plan?.accommodationDetails || [];
  const transports = plan?.transportDetails || [];
  const itinerary = plan?.itinerary || [];

  const { data: rawBookings = [] } = useTravelerBookings();
  const tripVendorBookings = useMemo(() => {
    const arr = Array.isArray(rawBookings) ? rawBookings : [];
    return arr.filter(
      (b: any) =>
        b?.tripId === tripId ||
        b?.reservation?.tripId === tripId ||
        (trip?.title && b?.notes?.includes(trip.title)),
    );
  }, [rawBookings, tripId, trip?.title]);

  const bookingsCount =
    flights.length +
    hotels.length +
    transports.length +
    tripVendorBookings.length;

  const tabsWithBadges = useMemo(
    () =>
      TABS.map(tab => {
        let badge = 0;
        if (tab.id === 'Bookings') badge = bookingsCount;
        if (tab.id === 'Itinerary') badge = itinerary.length;
        if (tab.id === 'Packing') badge = checkItems.length + packTotal;
        if (tab.id === 'Contacts') badge = contacts.length;
        return { ...tab, badge };
      }),
    [
      bookingsCount,
      itinerary.length,
      checkItems.length,
      packTotal,
      contacts.length,
    ],
  );

  // Contact handlers
  const handleAddContact = useCallback(
    (values: Record<string, string>) => {
      addContact(
        {
          type: values.type as IContact['type'],
          name: values.name || 'Unnamed',
          phone: values.phone || 'Not provided',
          email: values.email || '',
          address: values.address || '',
          relation: values.relation || '',
          provider: values.provider || '',
          policyNo: values.policyNo || '',
          coverage: values.coverage || '',
          country: values.country || '',
          workingHours: values.workingHours || '',
          notes: values.notes || '',
          isPrimary: values.isPrimary === 'true',
        },
        { onSuccess: () => setWizardConfig(null) },
      );
    },
    [addContact],
  );

  const handleUpdateContact = useCallback(
    (values: Record<string, string>) => {
      if (!editingContact?._id) return;
      updateContact(
        {
          contactId: editingContact._id,
          data: {
            type: values.type as IContact['type'],
            name: values.name || '',
            phone: values.phone || '',
            email: values.email || '',
            address: values.address || '',
            relation: values.relation || '',
            provider: values.provider || '',
            policyNo: values.policyNo || '',
            coverage: values.coverage || '',
            country: values.country || '',
            workingHours: values.workingHours || '',
            notes: values.notes || '',
            isPrimary: values.isPrimary === 'true',
          },
        },
        {
          onSuccess: () => {
            setWizardConfig(null);
            setEditingContact(null);
          },
        },
      );
    },
    [editingContact, updateContact],
  );

  const getContactFields = useCallback((contact?: IContact): FieldConfig[] => {
    const base: FieldConfig[] = [
      {
        key: 'type',
        label: 'Contact Type',
        icon: 'list',
        placeholder: 'Select Type',
        type: 'select',
        options: [
          'emergency',
          'insurance',
          'hotel',
          'embassy',
          'localEmergency',
        ],
      },
      { key: 'name', label: 'Name', icon: 'user', placeholder: 'Full name' },
      {
        key: 'phone',
        label: 'Phone',
        icon: 'phone',
        placeholder: '+1 234 567 890',
      },
      {
        key: 'email',
        label: 'Email',
        icon: 'mail',
        placeholder: 'email@example.com',
        halfWidth: true,
      },
      {
        key: 'address',
        label: 'Address',
        icon: 'map-pin',
        placeholder: 'Full address',
        halfWidth: true,
      },
      {
        key: 'notes',
        label: 'Notes',
        icon: 'file-text',
        placeholder: 'Notes...',
        multiline: true,
      },
      {
        key: 'isPrimary',
        label: 'Set as Primary',
        icon: 'star',
        placeholder: 'Select',
        type: 'select',
        options: ['true', 'false'],
        halfWidth: true,
      },
    ];
    const extra: FieldConfig[] = [];
    if (!contact || contact.type === 'emergency')
      extra.push({
        key: 'relation',
        label: 'Relation',
        icon: 'users',
        placeholder: 'e.g. Spouse',
        halfWidth: true,
      });
    if (!contact || contact.type === 'insurance')
      extra.push(
        {
          key: 'provider',
          label: 'Provider',
          icon: 'building',
          placeholder: 'e.g. Allianz',
          halfWidth: true,
        },
        {
          key: 'policyNo',
          label: 'Policy No.',
          icon: 'file-text',
          placeholder: 'Policy #',
          halfWidth: true,
        },
        {
          key: 'coverage',
          label: 'Coverage',
          icon: 'shield',
          placeholder: 'Medical, Travel',
          halfWidth: true,
        },
      );
    if (!contact || contact.type === 'embassy')
      extra.push(
        {
          key: 'country',
          label: 'Country',
          icon: 'flag',
          placeholder: 'e.g. USA',
          halfWidth: true,
        },
        {
          key: 'workingHours',
          label: 'Hours',
          icon: 'clock',
          placeholder: '9AM-5PM',
          halfWidth: true,
        },
      );
    return [...base, ...extra];
  }, []);

  const getContactInitialValues = useCallback(
    (c: IContact): Record<string, string> => ({
      type: c.type || 'emergency',
      name: c.name || '',
      phone: c.phone || '',
      email: c.email || '',
      address: c.address || '',
      relation: c.relation || '',
      provider: c.provider || '',
      policyNo: c.policyNo || '',
      coverage: c.coverage || '',
      country: c.country || '',
      workingHours: c.workingHours || '',
      notes: c.notes || '',
      isPrimary: String(c.isPrimary || false),
    }),
    [],
  );

  const openWizard = useCallback(
    (type: string, item?: any) => {
      haptics.light();

      // ─── Contact ──────────────────────────────────────────────
      if (type === 'contact') {
        if (item) {
          setEditingContact(item);
          setWizardConfig({
            title: 'Edit Contact',
            icon: 'user',
            iconColor: theme.colors.success,
            fields: getContactFields(item),
            onSave: handleUpdateContact,
            initialValues: getContactInitialValues(item),
          });
        } else {
          setEditingContact(null);
          setWizardConfig({
            title: 'Add Contact',
            icon: 'user-plus',
            iconColor: theme.colors.success,
            fields: getContactFields(),
            onSave: handleAddContact,
            initialValues: { type: 'emergency', isPrimary: 'false' },
          });
        }
        return;
      }

      // ─── Flight ───────────────────────────────────────────────
      if (type === 'flight') {
        const isEdit = !!item?._id;
        setWizardConfig({
          title: isEdit ? 'Edit Flight' : 'Add Flight',
          icon: 'plane',
          iconColor: theme.colors.info,
          fields: [
            {
              key: 'type',
              label: 'Flight Type',
              icon: 'arrow-left-right',
              placeholder: 'Select',
              type: 'select',
              options: ['departure', 'return', 'connecting'],
            },
            {
              key: 'airline',
              label: 'Airline',
              icon: 'plane',
              placeholder: 'e.g. Emirates',
            },
            {
              key: 'flightNo',
              label: 'Flight No.',
              icon: 'hash',
              placeholder: 'EK 202',
              halfWidth: true,
            },
            {
              key: 'date',
              label: 'Date',
              icon: 'calendar',
              placeholder: 'Select Date',
              halfWidth: true,
              type: 'date',
            },
            {
              key: 'from',
              label: 'From',
              icon: 'map-pin',
              placeholder: 'DXB',
              halfWidth: true,
            },
            {
              key: 'to',
              label: 'To',
              icon: 'map-pin',
              placeholder: 'LHR',
              halfWidth: true,
            },
            {
              key: 'time',
              label: 'Departure Time',
              icon: 'clock',
              placeholder: 'Select Time',
              type: 'time',
              halfWidth: true,
            },
            {
              key: 'cost',
              label: 'Cost',
              icon: 'banknote',
              placeholder: '0.00',
              halfWidth: true,
            },
            {
              key: 'confirmationNo',
              label: 'Booking Ref',
              icon: 'file-text',
              placeholder: 'Optional',
              halfWidth: true,
            },
          ],
          onSave: v => {
            const payload = {
              type: (v.type as any) || 'departure',
              airline: v.airline || '',
              flightNo: v.flightNo || '',
              from: v.from || '',
              to: v.to || '',
              date: v.date || '',
              time: v.time || '',
              cost: parseFloat(v.cost) || 0,
              confirmationNo: v.confirmationNo || '',
              status: item?.status || 'confirmed',
            };
            if (isEdit) {
              updateFlight(
                { flightId: item._id, data: payload },
                { onSuccess: () => setWizardConfig(null) },
              );
            } else {
              addFlight(payload, { onSuccess: () => setWizardConfig(null) });
            }
          },
          initialValues: item
            ? {
                type: item.type || 'departure',
                airline: item.airline || '',
                flightNo: item.flightNo || '',
                date: item.date
                  ? typeof item.date === 'string' && item.date.includes('T')
                    ? item.date.split('T')[0]
                    : String(item.date)
                  : '',
                from: item.from || '',
                to: item.to || '',
                time: item.time || '',
                cost:
                  item.cost !== undefined && item.cost !== null
                    ? String(item.cost)
                    : '',
                confirmationNo: item.confirmationNo || '',
              }
            : { type: 'departure' },
        });
        return;
      }

      // ─── Hotel / Accommodation ───────────────────────────────
      if (type === 'hotel') {
        const isEdit = !!item?._id;
        setWizardConfig({
          title: isEdit ? 'Edit Accommodation' : 'Add Accommodation',
          icon: 'hotel',
          iconColor: theme.colors.warning,
          fields: [
            {
              key: 'hotelName',
              label: 'Hotel Name',
              icon: 'hotel',
              placeholder: 'e.g. Taj Resort',
            },
            {
              key: 'checkIn',
              label: 'Check In',
              icon: 'calendar',
              placeholder: 'Select Date',
              halfWidth: true,
              type: 'date',
            },
            {
              key: 'checkOut',
              label: 'Check Out',
              icon: 'calendar',
              placeholder: 'Select Date',
              halfWidth: true,
              type: 'date',
            },
            {
              key: 'address',
              label: 'Location',
              icon: 'map-pin',
              placeholder: 'Address or Area',
            },
            {
              key: 'confirmationNo',
              label: 'Booking ID',
              icon: 'file-text',
              placeholder: 'Optional',
              halfWidth: true,
            },
            {
              key: 'cost',
              label: 'Cost',
              icon: 'banknote',
              placeholder: '0.00',
              halfWidth: true,
            },
            {
              key: 'contact',
              label: 'Contact',
              icon: 'phone',
              placeholder: 'Phone number',
              halfWidth: true,
            },
          ],
          onSave: v => {
            const payload = {
              hotelName: v.hotelName || '',
              address: v.address || '',
              checkIn: v.checkIn || '',
              checkOut: v.checkOut || '',
              confirmationNo: v.confirmationNo || '',
              contact: v.contact || '',
              notes: v.notes || item?.notes || '',
              cost: parseFloat(v.cost) || 0,
              status: item?.status || 'confirmed',
            };
            if (isEdit) {
              updateHotel(
                { accommodationId: item._id, data: payload },
                { onSuccess: () => setWizardConfig(null) },
              );
            } else {
              addHotel(payload, { onSuccess: () => setWizardConfig(null) });
            }
          },
          initialValues: item
            ? {
                hotelName: item.hotelName || '',
                checkIn: item.checkIn
                  ? typeof item.checkIn === 'string' &&
                    item.checkIn.includes('T')
                    ? item.checkIn.split('T')[0]
                    : String(item.checkIn)
                  : '',
                checkOut: item.checkOut
                  ? typeof item.checkOut === 'string' &&
                    item.checkOut.includes('T')
                    ? item.checkOut.split('T')[0]
                    : String(item.checkOut)
                  : '',
                address: item.address || '',
                confirmationNo: item.confirmationNo || '',
                cost:
                  item.cost !== undefined && item.cost !== null
                    ? String(item.cost)
                    : '',
                contact: item.contact || '',
              }
            : {},
        });
        return;
      }

      // ─── Transport ───────────────────────────────────────────
      if (type === 'transport') {
        const isEdit = !!item?._id;
        setWizardConfig({
          title: isEdit ? 'Edit Transport' : 'Add Transport',
          icon: 'car',
          iconColor: theme.colors.success,
          fields: [
            {
              key: 'type',
              label: 'Type',
              icon: 'car',
              placeholder: 'Select',
              type: 'select',
              options: [
                'train',
                'bus',
                'taxi',
                'ferry',
                'car-rental',
                'flight',
                'other',
              ],
            },
            {
              key: 'operator',
              label: 'Operator',
              icon: 'building',
              placeholder: 'e.g. Rajdhani',
            },
            {
              key: 'from',
              label: 'From',
              icon: 'map-pin',
              placeholder: 'City A',
              halfWidth: true,
            },
            {
              key: 'to',
              label: 'To',
              icon: 'map-pin',
              placeholder: 'City B',
              halfWidth: true,
            },
            {
              key: 'date',
              label: 'Date',
              icon: 'calendar',
              placeholder: 'Select Date',
              halfWidth: true,
              type: 'date',
            },
            {
              key: 'time',
              label: 'Time',
              icon: 'clock',
              placeholder: 'Select Time',
              halfWidth: true,
              type: 'time',
            },
            {
              key: 'pnr',
              label: 'PNR / Ref',
              icon: 'hash',
              placeholder: 'Optional',
              halfWidth: true,
            },
            {
              key: 'cost',
              label: 'Cost',
              icon: 'banknote',
              placeholder: '0.00',
              halfWidth: true,
            },
          ],
          onSave: v => {
            const payload = {
              type: (v.type as any) || 'train',
              operator: v.operator || '',
              pnr: v.pnr || '',
              from: v.from || '',
              to: v.to || '',
              date: v.date || '',
              time: v.time || '',
              cost: parseFloat(v.cost) || 0,
              notes: v.notes || item?.notes || '',
              status: item?.status || 'confirmed',
            };
            if (isEdit) {
              updateTransport(
                { transportId: item._id, data: payload },
                { onSuccess: () => setWizardConfig(null) },
              );
            } else {
              addTransport(payload, { onSuccess: () => setWizardConfig(null) });
            }
          },
          initialValues: item
            ? {
                type: item.type || 'train',
                operator: item.operator || '',
                pnr: item.pnr || '',
                from: item.from || '',
                to: item.to || '',
                date: item.date
                  ? typeof item.date === 'string' && item.date.includes('T')
                    ? item.date.split('T')[0]
                    : String(item.date)
                  : '',
                time: item.time || '',
                cost:
                  item.cost !== undefined && item.cost !== null
                    ? String(item.cost)
                    : '',
              }
            : { type: 'train' },
        });
        return;
      }

      // ─── Itinerary Day ───────────────────────────────────────
      if (type === 'day') {
        const isEdit = !!item?._id;

        // Parse structured schedule if saved in notes or day object
        let parsedNotes = {
          morning: item?.morningActivity || '',
          afternoon: item?.afternoonActivity || '',
          sunset: item?.sunsetActivity || '',
          evening: item?.eveningActivity || (item?.meals as any)?.dinner || '',
          transitNotes: item?.transitNotes || '',
          general: item?.notes || '',
        };

        if (item?.notes) {
          try {
            const raw = item.notes.trim();
            if (raw.startsWith('{') && raw.endsWith('}')) {
              const parsed = JSON.parse(raw);
              if (parsed && typeof parsed === 'object') {
                parsedNotes = {
                  morning: parsed.morning || item.morningActivity || '',
                  afternoon: parsed.afternoon || item.afternoonActivity || '',
                  sunset: parsed.sunset || item.sunsetActivity || '',
                  evening:
                    parsed.evening ||
                    item.eveningActivity ||
                    (item?.meals as any)?.dinner ||
                    '',
                  transitNotes: parsed.transitNotes || item.transitNotes || '',
                  general: parsed.general || '',
                };
              }
            } else {
              // Backward-compatibility: plain text activity string (e.g. "Manish")
              if (!parsedNotes.afternoon) parsedNotes.afternoon = raw;
              parsedNotes.general = raw;
            }
          } catch {
            if (!parsedNotes.afternoon) parsedNotes.afternoon = item.notes;
            parsedNotes.general = item.notes;
          }
        }

        setWizardConfig({
          title: isEdit ? 'Edit Itinerary Day' : 'Add Itinerary Day',
          icon: 'calendar',
          iconColor: theme.colors.primary,
          fields: [
            {
              key: 'date',
              label: 'Date',
              icon: 'calendar',
              placeholder: 'Select Date',
              type: 'date',
              halfWidth: true,
            },
            {
              key: 'destination',
              label: 'Destination',
              icon: 'map-pin',
              placeholder: 'e.g. Blossom park, Surat',
              halfWidth: true,
            },
            {
              key: 'accommodation',
              label: 'Stay / Accommodation',
              icon: 'hotel',
              placeholder: 'Hotel or resort name',
              halfWidth: true,
            },
            {
              key: 'transport',
              label: 'Transit / Commute',
              icon: 'car',
              placeholder: 'e.g. Flight, Cab, Rental scooter',
              halfWidth: true,
            },
            {
              key: 'morningActivity',
              label: 'Morning Activity (08:00 - 12:00)',
              icon: 'coffee',
              placeholder: 'e.g. Coastal café & morning stroll',
            },
            {
              key: 'afternoonActivity',
              label: 'Afternoon Adventure (12:00 - 16:30)',
              icon: 'compass',
              placeholder: 'e.g. Sightseeing, watersports, city walk',
            },
            {
              key: 'sunsetActivity',
              label: 'Golden Hour / Sunset (16:30 - 19:30)',
              icon: 'sun',
              placeholder: 'e.g. Sunset drinks & viewpoint',
            },
            {
              key: 'eveningActivity',
              label: 'Night Vibe / Dinner (19:30 - Late)',
              icon: 'moon',
              placeholder: 'e.g. Community feast, beach lounge',
            },
            {
              key: 'transitNotes',
              label: 'Transit Details / Commute Notes',
              icon: 'navigation',
              placeholder: 'e.g. 15 min scenic coastal ride, 12 min cab',
            },
            {
              key: 'notes',
              label: 'General Notes & Tips',
              icon: 'file-text',
              placeholder: 'Beach hopping, entry tickets, packing tips...',
              multiline: true,
            },
          ],
          onSave: v => {
            const morning = v.morningActivity?.trim() || '';
            const afternoon = v.afternoonActivity?.trim() || '';
            const sunset = v.sunsetActivity?.trim() || '';
            const evening = v.eveningActivity?.trim() || '';
            const transitNotes = v.transitNotes?.trim() || '';
            const general = v.notes?.trim() || '';

            // Store JSON structured notes to preserve all 4 milestones across any backend
            const structuredNotes = JSON.stringify({
              morning,
              afternoon,
              sunset,
              evening,
              transitNotes,
              general,
            });

            const payload = {
              day: item?.day || `Day ${(plan?.itinerary?.length || 0) + 1}`,
              date: v.date || '',
              destination: v.destination || '',
              transport: v.transport || '',
              accommodation: v.accommodation || '',
              morningActivity: morning,
              afternoonActivity: afternoon,
              sunsetActivity: sunset,
              eveningActivity: evening,
              transitNotes: transitNotes,
              meals: {
                ...(item?.meals || {}),
                breakfast: morning,
                dinner: evening,
              },
              notes: structuredNotes,
            };

            if (isEdit) {
              updateItineraryDay(
                { dayId: item._id, data: payload },
                { onSuccess: () => setWizardConfig(null) },
              );
            } else {
              addItineraryDay(payload, {
                onSuccess: () => setWizardConfig(null),
              });
            }
          },
          initialValues: item
            ? {
                date: item.date
                  ? typeof item.date === 'string' && item.date.includes('T')
                    ? item.date.split('T')[0]
                    : String(item.date)
                  : '',
                destination: item.destination || '',
                transport: item.transport || '',
                accommodation: item.accommodation || '',
                morningActivity: parsedNotes.morning,
                afternoonActivity: parsedNotes.afternoon,
                sunsetActivity: parsedNotes.sunset,
                eveningActivity: parsedNotes.evening,
                transitNotes: parsedNotes.transitNotes,
                notes: parsedNotes.general,
              }
            : {},
        });
        return;
      }

      // ─── Checklist ───────────────────────────────────────────
      if (type === 'checklist') {
        const isEdit = !!item?._id;
        setWizardConfig({
          title: isEdit ? 'Edit Task' : 'Add Task',
          icon: 'check-square',
          iconColor: theme.colors.accent,
          fields: [
            {
              key: 'item',
              label: 'Task',
              icon: 'file-text',
              placeholder: 'e.g. Book travel insurance...',
            },
            {
              key: 'priority',
              label: 'Priority',
              icon: 'flag',
              placeholder: 'Select',
              type: 'select',
              options: ['low', 'medium', 'high'],
              halfWidth: true,
            },
            {
              key: 'dueDate',
              label: 'Due Date',
              icon: 'calendar',
              placeholder: 'Optional',
              type: 'date',
              halfWidth: true,
            },
          ],
          onSave: v => {
            const payload = {
              item: v.item,
              priority: (v.priority as any) || 'medium',
              dueDate: v.dueDate || undefined,
            };
            if (isEdit) {
              updateChecklistItem(
                { itemId: item._id, data: payload },
                { onSuccess: () => setWizardConfig(null) },
              );
            } else {
              addChecklistItem(payload, {
                onSuccess: () => setWizardConfig(null),
              });
            }
          },
          initialValues: item
            ? {
                item: item.item || '',
                priority: item.priority || 'medium',
                dueDate: item.dueDate
                  ? typeof item.dueDate === 'string' &&
                    item.dueDate.includes('T')
                    ? item.dueDate.split('T')[0]
                    : String(item.dueDate)
                  : '',
              }
            : { priority: 'medium' },
        });
        return;
      }

      // ─── Packing ─────────────────────────────────────────────
      if (type === 'packing') {
        setWizardConfig({
          title: 'Add Packing Item',
          icon: 'package',
          iconColor: theme.colors.danger,
          fields: [
            {
              key: 'category',
              label: 'Category',
              icon: 'tag',
              placeholder: 'Select Category',
              type: 'select',
              options: [
                'Clothing',
                'Toiletries',
                'Electronics',
                'Documents',
                'Health',
                'General',
              ],
            },
            {
              key: 'name',
              label: 'Item Name',
              icon: 'file-text',
              placeholder: 'e.g. Passport, Sunglasses...',
            },
            {
              key: 'quantity',
              label: 'Quantity',
              icon: 'hash',
              placeholder: '1',
              halfWidth: true,
            },
            {
              key: 'priority',
              label: 'Priority',
              icon: 'flag',
              placeholder: 'Select',
              type: 'select',
              options: ['essential', 'recommended', 'optional'],
              halfWidth: true,
            },
          ],
          onSave: v =>
            addPackingItem(
              {
                category: v.category || 'General',
                name: v.name,
                quantity: parseInt(v.quantity) || 1,
                priority: (v.priority as any) || 'recommended',
              },
              { onSuccess: () => setWizardConfig(null) },
            ),
        });
        return;
      }

      // ─── Budget ──────────────────────────────────────────────
      if (type === 'budget') {
        setWizardConfig({
          title: 'Set Budget & Allocations',
          icon: 'banknote',
          iconColor: theme.colors.warning,
          fields: [
            {
              key: 'total',
              label: 'Total Budget',
              icon: 'banknote',
              placeholder: 'Enter total budget',
            },
            {
              key: 'flights',
              label: 'Flights',
              icon: 'plane',
              placeholder: '0',
              halfWidth: true,
            },
            {
              key: 'accommodation',
              label: 'Accommodation',
              icon: 'hotel',
              placeholder: '0',
              halfWidth: true,
            },
            {
              key: 'transport',
              label: 'Transport',
              icon: 'car',
              placeholder: '0',
              halfWidth: true,
            },
            {
              key: 'food',
              label: 'Food',
              icon: 'utensils',
              placeholder: '0',
              halfWidth: true,
            },
            {
              key: 'activities',
              label: 'Activities',
              icon: 'zap',
              placeholder: '0',
              halfWidth: true,
            },
            {
              key: 'shopping',
              label: 'Shopping',
              icon: 'shopping-bag',
              placeholder: '0',
              halfWidth: true,
            },
            {
              key: 'miscellaneous',
              label: 'Misc.',
              icon: 'ellipsis',
              placeholder: '0',
              halfWidth: true,
            },
          ],
          onSave: v => {
            updateBudget({
              total: parseFloat(v.total) || 0,
              spent: budget.spent || 0,
              currency: budget.currency || 'INR',
              flights: parseFloat(v.flights) || 0,
              accommodation: parseFloat(v.accommodation) || 0,
              transport: parseFloat(v.transport) || 0,
              food: parseFloat(v.food) || 0,
              activities: parseFloat(v.activities) || 0,
              shopping: parseFloat(v.shopping) || 0,
              miscellaneous: parseFloat(v.miscellaneous) || 0,
            });
            setWizardConfig(null);
          },
          initialValues: {
            total: String(budget.total || ''),
            flights: String(budget.flights || ''),
            accommodation: String(budget.accommodation || ''),
            transport: String(budget.transport || ''),
            food: String(budget.food || ''),
            activities: String(budget.activities || ''),
            shopping: String(budget.shopping || ''),
            miscellaneous: String(budget.miscellaneous || ''),
          },
        });
        return;
      }
    },
    [
      theme,
      plan,
      budget,
      handleAddContact,
      handleUpdateContact,
      getContactFields,
      getContactInitialValues,
      addFlight,
      updateFlight,
      addHotel,
      updateHotel,
      addTransport,
      updateTransport,
      addItineraryDay,
      updateItineraryDay,
      addChecklistItem,
      updateChecklistItem,
      addPackingItem,
      updateBudget,
    ],
  );

  // Filtered itinerary for day-navigation
  const filteredItinerary = useMemo(() => {
    if (!selectedDayFilter) return itinerary;
    return itinerary.filter(
      (d: any) =>
        String(d.day) === selectedDayFilter ||
        String(d._id) === selectedDayFilter,
    );
  }, [itinerary, selectedDayFilter]);

  // ─── Loading & Error States ────────────────────────────────────
  if (isLoading) {
    return (
      <View style={layoutStyles(theme).centerContainer}>
        <GlobalLoader
          variant="inline"
          size="large"
          color={theme.colors.primary}
        />
        <Text
          style={[
            layoutStyles(theme).loadingText,
            { color: theme.colors.textSecondary },
          ]}
        >
          Loading workspace…
        </Text>
      </View>
    );
  }

  if (!plan) {
    return (
      <View style={layoutStyles(theme).centerContainer}>
        <EmptyState
          icon="alert-circle"
          title="Workspace Unavailable"
          description="Failed to load your travel plan."
          actionLabel="Try Again"
          onAction={() => refetch()}
        />
      </View>
    );
  }

  // ─── SUBVIEWS ──────────────────────────────────────────────────

  // 1. OVERVIEW VIEW
  const renderOverview = () => (
    <Animated.View entering={FadeIn} style={{ gap: 16 }}>
      {/* Launch Banner if pending */}
      {plan?.tripStatus !== 'active' && plan?.tripStatus !== 'completed' && (
        <View
          style={[
            layoutStyles(theme).launchBanner,
            {
              backgroundColor: theme.isDark
                ? 'rgba(37, 99, 235, 0.12)'
                : 'rgba(37, 99, 235, 0.08)',
              borderColor: `${theme.colors.primary}24`,
            },
          ]}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              flex: 1,
            }}
          >
            <View
              style={[
                layoutStyles(theme).launchIcon,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <AppIcon name="zap" size={16} color="#FFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  layoutStyles(theme).launchTitle,
                  { color: theme.colors.textPrimary },
                ]}
              >
                Ready to take off?
              </Text>
              <Text
                style={[
                  layoutStyles(theme).launchSub,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Activate your travel plan to unlock live tracking
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => setShowActivationModal(true)}
            style={[
              layoutStyles(theme).launchBtn,
              { backgroundColor: theme.colors.primary },
            ]}
          >
            <Text style={layoutStyles(theme).launchBtnText}>Activate Trip</Text>
          </Pressable>
        </View>
      )}

      {/* KPI Progress Strip */}
      <PlannerProgressCard
        planningProgress={plan.planningProgress?.overall || 0}
        bookingsCount={bookingsCount}
        bookingsTotal={4}
        packingProgress={packProgress}
        tasksCompleted={checkDone}
        tasksTotal={checkItems.length}
      />

      {/* Budget Card */}
      <BudgetSummaryCard
        total={budget.total}
        spent={budget.spent}
        currency={budget.currency}
        onEdit={() => openWizard('budget')}
        onSetReminder={() => {
          createBudgetReminder(
            { category: 'Overall', spentPercent: 80, month: new Date() },
            {
              onSuccess: () => Alert.alert('Success', 'Budget reminder active'),
              onError: (err: any) =>
                Alert.alert('Error', err.message || 'Failed to set reminder'),
            },
          );
        }}
        breakdown={[
          {
            label: 'Flights',
            value: budget.flights,
            icon: 'send',
            color: theme.colors.info,
          },
          {
            label: 'Hotels',
            value: budget.accommodation,
            icon: 'hotel',
            color: theme.colors.warning,
          },
          {
            label: 'Transport',
            value: budget.transport,
            icon: 'truck',
            color: theme.colors.success,
          },
          {
            label: 'Food',
            value: budget.food,
            icon: 'utensils',
            color: theme.colors.warning,
          },
          {
            label: 'Activities',
            value: budget.activities,
            icon: 'zap',
            color: theme.colors.accent,
          },
          {
            label: 'Shopping',
            value: budget.shopping,
            icon: 'shopping-bag',
            color: theme.colors.danger,
          },
        ]}
      />

      {/* Quick Scratchpad Notes */}
      <View style={{ gap: 10 }}>
        <SectionHeader
          title="Trip Notepad"
          icon="file-text"
          iconColor={theme.colors.primary}
        />
        <View
          style={[
            layoutStyles(theme).notepadCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.isDark
                ? 'rgba(255, 255, 255, 0.08)'
                : 'rgba(0, 0, 0, 0.06)',
            },
          ]}
        >
          <TextInput
            style={[
              layoutStyles(theme).notesInput,
              {
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontFamily.sans,
              },
            ]}
            multiline
            placeholder="Jot down quick thoughts, flight gate info, places to visit, or group notes..."
            placeholderTextColor={theme.colors.textTertiary}
            value={notesText}
            onChangeText={setNotesText}
            onBlur={() => updatePlan({ notes: notesText })}
          />
          <View style={layoutStyles(theme).notesFooter}>
            <Text
              style={[
                layoutStyles(theme).notesAutoSave,
                { color: theme.colors.textTertiary },
              ]}
            >
              Changes auto-save on blur
            </Text>
          </View>
        </View>
      </View>

      {/* Reminders Stream */}
      <View style={{ gap: 10 }}>
        <SectionHeader
          title="Trip Reminders"
          icon="bell"
          iconColor={theme.colors.warning}
        />
        {isLoadingReminders ? (
          <GlobalLoader
            variant="inline"
            size="small"
            color={theme.colors.warning}
          />
        ) : tripReminders.length === 0 ? (
          <View
            style={[
              layoutStyles(theme).emptyReminders,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.isDark
                  ? 'rgba(255, 255, 255, 0.06)'
                  : 'rgba(0, 0, 0, 0.05)',
              },
            ]}
          >
            <AppIcon name="bell" size={16} color={theme.colors.textTertiary} />
            <Text
              style={[
                layoutStyles(theme).emptyRemindersText,
                { color: theme.colors.textTertiary },
              ]}
            >
              No active alerts. Add tasks with due dates or set budget warnings.
            </Text>
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            {tripReminders.map((reminder: any) => (
              <View
                key={reminder._id}
                style={[
                  layoutStyles(theme).reminderRow,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.isDark
                      ? 'rgba(255, 255, 255, 0.06)'
                      : 'rgba(0, 0, 0, 0.05)',
                  },
                ]}
              >
                <AppIcon name="bell" size={14} color={theme.colors.warning} />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      layoutStyles(theme).reminderTitle,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    {reminder.title}
                  </Text>
                  {reminder.message ? (
                    <Text
                      style={[
                        layoutStyles(theme).reminderMsg,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      {reminder.message}
                    </Text>
                  ) : null}
                </View>
                {reminder.status === 'active' && (
                  <View style={layoutStyles(theme).activeBadge}>
                    <Text style={layoutStyles(theme).activeBadgeText}>
                      ACTIVE
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}
      </View>
    </Animated.View>
  );

  // 2. ITINERARY VIEW
  const renderItinerary = () => (
    <Animated.View entering={FadeIn} style={{ gap: 14 }}>
      {/* Top Header Bar */}
      <View style={layoutStyles(theme).itineraryHeaderBar}>
        <View style={layoutStyles(theme).itineraryTitleRow}>
          <View
            style={[
              layoutStyles(theme).tabIconBox,
              {
                backgroundColor: `${theme.colors.primary}12`,
                borderColor: `${theme.colors.primary}24`,
              },
            ]}
          >
            <AppIcon name="calendar" size={15} color={theme.colors.primary} />
          </View>
          <Text
            style={[
              layoutStyles(theme).itineraryTitle,
              { color: theme.colors.textPrimary },
            ]}
          >
            Trip Timeline
          </Text>
          {itinerary.length > 0 && (
            <View
              style={[
                layoutStyles(theme).dayCountPill,
                { backgroundColor: `${theme.colors.primary}12` },
              ]}
            >
              <Text
                style={[
                  layoutStyles(theme).dayCountText,
                  { color: theme.colors.primary },
                ]}
              >
                {itinerary.length} {itinerary.length === 1 ? 'DAY' : 'DAYS'}
              </Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          <Pressable
            onPress={() => {
              haptics.light();
              generateItinerary();
            }}
            style={({ pressed }) => [
              layoutStyles(theme).aiPlanBtn,
              {
                borderColor: `${theme.colors.primary}30`,
                backgroundColor: `${theme.colors.primary}10`,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <AppIcon name="sparkles" size={11} color={theme.colors.primary} />
            <Text
              style={[
                layoutStyles(theme).aiPlanText,
                { color: theme.colors.primary },
              ]}
            >
              AI Plan
            </Text>
          </Pressable>

          <Pressable
            onPress={() => openWizard('day')}
            style={({ pressed }) => [
              layoutStyles(theme).addDayBtn,
              {
                backgroundColor: theme.colors.primary,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <AppIcon name="plus" size={12} color="#FFFFFF" />
            <Text style={layoutStyles(theme).addDayBtnText}>Add Day</Text>
          </Pressable>
        </View>
      </View>

      {/* Horizontal Day Chips Filter (Mobile / Desktop) */}
      {itinerary.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 6, paddingVertical: 2 }}
        >
          <Pressable
            onPress={() => setSelectedDayFilter(null)}
            style={[
              layoutStyles(theme).dayChip,
              selectedDayFilter === null
                ? {
                    backgroundColor: theme.colors.primary,
                    borderColor: theme.colors.primary,
                  }
                : {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.isDark
                      ? 'rgba(255, 255, 255, 0.08)'
                      : 'rgba(0, 0, 0, 0.08)',
                  },
            ]}
          >
            <Text
              style={[
                layoutStyles(theme).dayChipText,
                {
                  color:
                    selectedDayFilter === null
                      ? '#FFFFFF'
                      : theme.colors.textSecondary,
                },
              ]}
            >
              All Days ({itinerary.length})
            </Text>
          </Pressable>

          {itinerary.map((d: any, idx: number) => {
            const isSelected = selectedDayFilter === String(d.day || d._id);
            return (
              <Pressable
                key={`filter-${d._id || idx}`}
                onPress={() =>
                  setSelectedDayFilter(
                    isSelected ? null : String(d.day || d._id),
                  )
                }
                style={[
                  layoutStyles(theme).dayChip,
                  isSelected
                    ? {
                        backgroundColor: theme.colors.primary,
                        borderColor: theme.colors.primary,
                      }
                    : {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.isDark
                          ? 'rgba(255, 255, 255, 0.08)'
                          : 'rgba(0, 0, 0, 0.08)',
                      },
                ]}
              >
                <Text
                  style={[
                    layoutStyles(theme).dayChipText,
                    {
                      color: isSelected
                        ? '#FFFFFF'
                        : theme.colors.textSecondary,
                    },
                  ]}
                >
                  Day {idx + 1}
                  {d.destination ? ` · ${d.destination.split(',')[0]}` : ''}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {/* Feed Timeline */}
      <ItineraryTimeline
        days={filteredItinerary}
        vendorBookings={tripVendorBookings}
        onEdit={(index: number) => {
          const day = filteredItinerary[index];
          if (day) openWizard('day', day);
        }}
        onDelete={(index: number) => {
          const day = filteredItinerary[index];
          if (day?._id) deleteItineraryDay(day._id);
        }}
        onAddDay={() => openWizard('day')}
      />

      {/* Contextual Tours & Activities Card for Free Users */}
      {!isAdFree && (
        <View style={{ marginTop: 16, width: '100%' }}>
          <TravelAffiliateCard
            destination={trip?.title || trip?.destination}
            type="activity"
            customTitle={`Top Experiences & Day Tours in ${trip?.title || 'Destination'}`}
            customSubtitle="Skip ticket queues with top-rated guided tours and activities"
          />
        </View>
      )}
    </Animated.View>
  );

  // 3. BOOKINGS VIEW
  const renderBookings = () => (
    <Animated.View entering={FadeIn} style={{ gap: 20 }}>
      {/* ── Verified Vendor Stays & Digital Passes ── */}
      {tripVendorBookings.length > 0 && (
        <BookingSection
          title="Digital Keycards & Stays"
          icon="ticket"
          color="#8B5CF6"
          count={tripVendorBookings.length}
          onAdd={() => router.push('/(app)/bookings')}
        >
          <View style={{ gap: 10 }}>
            {tripVendorBookings.map((b: any, i: number) => {
              const statusStr = (b.status || 'CONFIRMED').toUpperCase();
              const isAccepted =
                statusStr === 'ACCEPTED' || statusStr === 'CONFIRMED';
              const isCompleted = statusStr === 'COMPLETED';
              const isPending =
                statusStr === 'PENDING' || statusStr === 'REQUESTED';
              const isDeclined =
                statusStr === 'DECLINED' || statusStr === 'REJECTED';
              const isCancelled = statusStr === 'CANCELLED';

              const statusColor =
                isAccepted || isCompleted
                  ? '#10B981'
                  : isPending
                    ? '#F59E0B'
                    : '#EF4444';
              const statusBg =
                isAccepted || isCompleted
                  ? 'rgba(16, 185, 129, 0.12)'
                  : isPending
                    ? 'rgba(245, 158, 11, 0.12)'
                    : 'rgba(239, 68, 68, 0.12)';

              const actionLabel = isCompleted
                ? 'Past Voucher →'
                : isAccepted
                  ? 'Open 3D Keycard →'
                  : isPending
                    ? 'Review Request →'
                    : 'View Notice →';

              const actionColor = isAccepted
                ? '#8B5CF6'
                : isCompleted
                  ? '#10B981'
                  : isPending
                    ? '#F59E0B'
                    : '#EF4444';

              const reason = b.rejectionReason || b.reason;

              return (
                <Animated.View
                  entering={FadeInDown.delay(i * 30)}
                  key={b.id || i}
                >
                  <GlassCard
                    style={{
                      padding: 14,
                      borderRadius: 16,
                      borderWidth: 1,
                      borderColor: theme.isDark
                        ? 'rgba(139, 92, 246, 0.28)'
                        : 'rgba(139, 92, 246, 0.16)',
                      backgroundColor: theme.isDark
                        ? 'rgba(20, 24, 33, 0.8)'
                        : '#FFFFFF',
                    }}
                    intensity={theme.isDark ? 16 : 8}
                    pressable
                    onPress={() => {
                      haptics.light();
                      router.push(`/(app)/bookings/${b.id}`);
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 8,
                      }}
                    >
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 10,
                          flex: 1,
                        }}
                      >
                        <View
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 10,
                            backgroundColor:
                              isDeclined || isCancelled
                                ? 'rgba(239, 68, 68, 0.12)'
                                : 'rgba(139, 92, 246, 0.12)',
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}
                        >
                          <AppIcon
                            name={
                              isDeclined || isCancelled
                                ? 'slash'
                                : isCompleted
                                  ? 'award'
                                  : 'key'
                            }
                            size={16}
                            color={
                              isDeclined || isCancelled
                                ? '#EF4444'
                                : isCompleted
                                  ? '#10B981'
                                  : '#8B5CF6'
                            }
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={{
                              fontSize: 15,
                              fontWeight: '700',
                              color: theme.colors.textPrimary,
                            }}
                            numberOfLines={1}
                          >
                            {b.businessName ||
                              b.serviceName ||
                              'Stay & Experience'}
                          </Text>
                          <Text
                            style={{
                              fontSize: 12,
                              color: theme.colors.textTertiary,
                              marginTop: 1,
                            }}
                          >
                            {b.bookingDate
                              ? `Date: ${b.bookingDate}`
                              : 'Confirmed Pass'}{' '}
                            · {b.guestCount || 2} Guests
                          </Text>
                        </View>
                      </View>

                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 5,
                          paddingHorizontal: 8,
                          paddingVertical: 4,
                          borderRadius: 8,
                          backgroundColor: statusBg,
                        }}
                      >
                        <View
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: statusColor,
                          }}
                        />
                        <Text
                          style={{
                            color: statusColor,
                            fontSize: 11,
                            fontWeight: '700',
                          }}
                        >
                          {statusStr}
                        </Text>
                      </View>
                    </View>

                    {(isDeclined || isCancelled) && (
                      <View
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 6,
                          borderRadius: 8,
                          backgroundColor: 'rgba(239, 68, 68, 0.08)',
                          marginBottom: 8,
                        }}
                      >
                        <Text
                          style={{
                            color: '#EF4444',
                            fontSize: 11,
                            fontWeight: '600',
                          }}
                          numberOfLines={2}
                        >
                          {isDeclined ? 'Declined: ' : 'Cancelled: '}
                          {reason || 'Accommodating dates unavailable'}
                        </Text>
                      </View>
                    )}

                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingTop: 8,
                        borderTopWidth: 1,
                        borderTopColor: theme.isDark
                          ? 'rgba(255,255,255,0.06)'
                          : 'rgba(0,0,0,0.05)',
                      }}
                    >
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <AppIcon
                          name="lock"
                          size={12}
                          color={theme.colors.textSecondary}
                        />
                        <Text
                          style={{
                            color: theme.colors.textSecondary,
                            fontSize: 12,
                            fontWeight: '600',
                          }}
                        >
                          Ref:{' '}
                          {b.bookingReference ||
                            `#BK-${b.id?.slice(-4) || '8492'}`}
                        </Text>
                      </View>

                      <Text
                        style={{
                          color: actionColor,
                          fontSize: 12,
                          fontWeight: '700',
                        }}
                      >
                        {actionLabel}
                      </Text>
                    </View>
                  </GlassCard>
                </Animated.View>
              );
            })}
          </View>
        </BookingSection>
      )}

      {/* Flights Section */}
      <BookingSection
        title="Flights & Air Travel"
        icon="plane"
        color={theme.colors.info}
        count={flights.length}
        onAdd={() => openWizard('flight')}
      >
        {flights.length === 0 ? (
          <EmptyState
            icon="plane"
            title="No Flights Added"
            description="Keep your flight boarding passes and routes organized."
            actionLabel="Add Flight"
            onAction={() => openWizard('flight')}
          />
        ) : (
          <View style={{ gap: 8 }}>
            {flights.map((f: any, i: number) => (
              <Animated.View
                entering={FadeInDown.delay(i * 30)}
                key={f._id || i}
              >
                <FlightCard
                  flight={f}
                  onEdit={() => openWizard('flight', f)}
                  onDelete={() => deleteFlight(f._id)}
                />
              </Animated.View>
            ))}
          </View>
        )}
      </BookingSection>

      {/* Accommodations Section */}
      <BookingSection
        title="Hotels & Stays"
        icon="hotel"
        color={theme.colors.warning}
        count={hotels.length}
        onAdd={() => openWizard('hotel')}
      >
        {hotels.length === 0 ? (
          <EmptyState
            icon="hotel"
            title="No Accommodations"
            description="Add hotel reservations, villas, or host stays."
            actionLabel="Add Hotel"
            onAction={() => openWizard('hotel')}
          />
        ) : (
          <View style={{ gap: 8 }}>
            {hotels.map((h: any, i: number) => (
              <Animated.View
                entering={FadeInDown.delay(i * 30)}
                key={h._id || i}
              >
                <HotelCard
                  hotel={h}
                  onEdit={() => openWizard('hotel', h)}
                  onDelete={() => deleteHotel(h._id)}
                />
              </Animated.View>
            ))}
          </View>
        )}
      </BookingSection>

      {/* Transport Section */}
      <BookingSection
        title="Ground & Local Transit"
        icon="car"
        color={theme.colors.success}
        count={transports.length}
        onAdd={() => openWizard('transport')}
      >
        {transports.length === 0 ? (
          <EmptyState
            icon="car"
            title="No Ground Transit"
            description="Add trains, cabs, ferries, or rental car confirmations."
            actionLabel="Add Transport"
            onAction={() => openWizard('transport')}
          />
        ) : (
          <View style={{ gap: 8 }}>
            {transports.map((t: any, i: number) => (
              <Animated.View
                entering={FadeInDown.delay(i * 30)}
                key={t._id || i}
              >
                <TransportCard
                  transport={t}
                  onEdit={() => openWizard('transport', t)}
                  onDelete={() => deleteTransport(t._id)}
                />
              </Animated.View>
            ))}
          </View>
        )}
      </BookingSection>
    </Animated.View>
  );

  // 4. PACKING & TASKS VIEW
  const renderPacking = () => (
    <Animated.View entering={FadeIn} style={{ gap: 20 }}>
      {/* To-Do Checklist */}
      <View style={{ gap: 10 }}>
        <SectionHeader
          title="Trip Checklist"
          icon="check-square"
          iconColor={theme.colors.accent}
          count={checkItems.length}
          action={{ label: 'Add Task', onPress: () => openWizard('checklist') }}
        />

        {checkItems.length === 0 ? (
          <EmptyState
            icon="check-circle"
            title="Checklist Clear"
            description="Create tasks to stay prepared before your departure."
            actionLabel="Add First Task"
            onAction={() => openWizard('checklist')}
          />
        ) : (
          <View
            style={[
              taskStyles(theme).wrapper,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.isDark
                  ? 'rgba(255, 255, 255, 0.08)'
                  : 'rgba(0, 0, 0, 0.06)',
              },
            ]}
          >
            {/* Header with Progress Bar */}
            <View
              style={[
                taskStyles(theme).progressStrip,
                {
                  borderBottomColor: theme.isDark
                    ? 'rgba(255, 255, 255, 0.06)'
                    : 'rgba(0, 0, 0, 0.05)',
                },
              ]}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={[
                    taskStyles(theme).progressLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {checkDone} of {checkItems.length} completed
                </Text>
                <View style={taskStyles(theme).progressPill}>
                  <Text style={taskStyles(theme).progressPillText}>
                    {checkProgress}%
                  </Text>
                </View>
              </View>
              <View
                style={[
                  taskStyles(theme).progressTrack,
                  {
                    backgroundColor: theme.isDark
                      ? 'rgba(255, 255, 255, 0.08)'
                      : 'rgba(0, 0, 0, 0.06)',
                  },
                ]}
              >
                <LinearGradient
                  colors={['#FF6B00', '#EA580C']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[
                    taskStyles(theme).progressFill,
                    { width: `${Math.max(checkProgress, 4)}%` as any },
                  ]}
                />
              </View>
            </View>

            {/* Task Rows */}
            <View style={taskStyles(theme).list}>
              {checkItems.map((entry: any, index: number) => (
                <Animated.View
                  entering={FadeInDown.delay(index * 20)}
                  key={entry._id || index}
                  layout={LinearTransition.springify()}
                >
                  <View
                    style={[
                      taskStyles(theme).row,
                      {
                        borderBottomColor: theme.isDark
                          ? 'rgba(255, 255, 255, 0.04)'
                          : 'rgba(0, 0, 0, 0.04)',
                        borderBottomWidth:
                          index === checkItems.length - 1 ? 0 : 1,
                      },
                    ]}
                  >
                    {/* Checkbox — Direct, highly responsive press target */}
                    <Pressable
                      hitSlop={10}
                      onPress={() => {
                        haptics.selection();
                        toggleChecklistItem(entry._id || entry.item);
                      }}
                      style={[
                        taskStyles(theme).checkbox,
                        entry.checked
                          ? {
                              backgroundColor: '#10B981',
                              borderColor: '#10B981',
                            }
                          : {
                              backgroundColor: theme.isDark
                                ? 'rgba(255, 255, 255, 0.06)'
                                : 'rgba(0, 0, 0, 0.04)',
                              borderColor: theme.isDark
                                ? 'rgba(255, 255, 255, 0.22)'
                                : 'rgba(0, 0, 0, 0.18)',
                            },
                      ]}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: !!entry.checked }}
                      accessibilityLabel={`Mark ${entry.item} as ${entry.checked ? 'incomplete' : 'complete'}`}
                    >
                      {entry.checked && (
                        <AppIcon name="check" size={12} color="#FFFFFF" />
                      )}
                    </Pressable>

                    {/* Title & Date — Clickable to toggle task */}
                    <Pressable
                      style={{ flex: 1, gap: 3, paddingVertical: 3 }}
                      onPress={() => {
                        haptics.selection();
                        toggleChecklistItem(entry._id || entry.item);
                      }}
                    >
                      <Text
                        style={[
                          taskStyles(theme).taskText,
                          { color: theme.colors.textPrimary },
                          entry.checked && {
                            color: theme.colors.textTertiary,
                            textDecorationLine: 'line-through',
                          },
                        ]}
                        numberOfLines={2}
                      >
                        {entry.item}
                      </Text>

                      {entry.dueDate ? (
                        <View style={taskStyles(theme).dueRow}>
                          <AppIcon
                            name="calendar"
                            size={10}
                            color={theme.colors.textTertiary}
                          />
                          <Text
                            style={[
                              taskStyles(theme).dueText,
                              { color: theme.colors.textTertiary },
                            ]}
                          >
                            Due {format(new Date(entry.dueDate), 'MMM d')}
                          </Text>
                        </View>
                      ) : null}
                    </Pressable>

                    {/* Priority Badge */}
                    {entry.priority === 'high' && (
                      <View
                        style={[
                          taskStyles(theme).priorityPill,
                          {
                            backgroundColor: 'rgba(239, 68, 68, 0.12)',
                            borderColor: 'rgba(239, 68, 68, 0.25)',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            taskStyles(theme).priorityText,
                            { color: '#EF4444' },
                          ]}
                        >
                          HIGH
                        </Text>
                      </View>
                    )}
                    {entry.priority === 'medium' && (
                      <View
                        style={[
                          taskStyles(theme).priorityPill,
                          {
                            backgroundColor: 'rgba(245, 158, 11, 0.12)',
                            borderColor: 'rgba(245, 158, 11, 0.25)',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            taskStyles(theme).priorityText,
                            { color: '#F59E0B' },
                          ]}
                        >
                          MED
                        </Text>
                      </View>
                    )}

                    {/* Actions */}
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Pressable
                        onPress={() => openWizard('checklist', entry)}
                        style={taskStyles(theme).actionBtn}
                        hitSlop={8}
                        accessibilityLabel="Edit task"
                      >
                        <AppIcon
                          name="edit-2"
                          size={13}
                          color={theme.colors.textSecondary}
                        />
                      </Pressable>
                      <Pressable
                        onPress={() =>
                          deleteChecklistItem(entry._id || entry.item)
                        }
                        style={taskStyles(theme).actionBtn}
                        hitSlop={8}
                        accessibilityLabel="Delete task"
                      >
                        <AppIcon
                          name="trash-2"
                          size={13}
                          color={theme.colors.textTertiary}
                        />
                      </Pressable>
                    </View>
                  </View>
                </Animated.View>
              ))}
            </View>
          </View>
        )}
      </View>

      {/* Luggage Packing List */}
      <View style={{ gap: 10 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <SectionHeader
            title="Luggage & Packing"
            icon="package"
            iconColor={theme.colors.danger}
            count={packTotal}
          />
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {packingCategories.length === 0 && (
              <Pressable
                onPress={() => {
                  haptics.light();
                  initializePackingList();
                }}
                style={[
                  taskStyles(theme).topActionBtn,
                  {
                    borderColor: `${theme.colors.primary}30`,
                    backgroundColor: `${theme.colors.primary}12`,
                  },
                ]}
              >
                <AppIcon name="zap" size={11} color={theme.colors.primary} />
                <Text
                  style={[
                    taskStyles(theme).topActionText,
                    { color: theme.colors.primary },
                  ]}
                >
                  Load Defaults
                </Text>
              </Pressable>
            )}
            <Pressable
              onPress={() => openWizard('packing')}
              style={[
                taskStyles(theme).topActionBtn,
                {
                  borderColor: `${theme.colors.danger}30`,
                  backgroundColor: `${theme.colors.danger}12`,
                },
              ]}
            >
              <AppIcon name="plus" size={11} color={theme.colors.danger} />
              <Text
                style={[
                  taskStyles(theme).topActionText,
                  { color: theme.colors.danger },
                ]}
              >
                Add Item
              </Text>
            </Pressable>
          </View>
        </View>

        {packingCategories.length === 0 ? (
          <EmptyState
            icon="package"
            title="Luggage Empty"
            description="Create your luggage packing checklist or load standard travel items."
            actionLabel="Load Default List"
            onAction={() => initializePackingList()}
          />
        ) : (
          <View style={{ gap: 10 }}>
            {/* Overall Packing Progress */}
            <View
              style={[
                taskStyles(theme).progressStrip,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.isDark
                    ? 'rgba(255, 255, 255, 0.08)'
                    : 'rgba(0, 0, 0, 0.06)',
                  borderRadius: 12,
                  borderWidth: 1,
                },
              ]}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={[
                    taskStyles(theme).progressLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {packDone} of {packTotal} packed
                </Text>
                <View
                  style={[
                    taskStyles(theme).progressPill,
                    { backgroundColor: 'rgba(239, 68, 68, 0.12)' },
                  ]}
                >
                  <Text
                    style={[
                      taskStyles(theme).progressPillText,
                      { color: '#EF4444' },
                    ]}
                  >
                    {packProgress}%
                  </Text>
                </View>
              </View>
              <View
                style={[
                  taskStyles(theme).progressTrack,
                  {
                    backgroundColor: theme.isDark
                      ? 'rgba(255, 255, 255, 0.08)'
                      : 'rgba(0, 0, 0, 0.06)',
                  },
                ]}
              >
                <LinearGradient
                  colors={['#F43F5E', '#E11D48']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[
                    taskStyles(theme).progressFill,
                    { width: `${Math.max(packProgress, 4)}%` as any },
                  ]}
                />
              </View>
            </View>

            {/* Categorized Luggage Sections */}
            {packingCategories.map((category: any, catIndex: number) => {
              const catConfig = getCategoryConfig(category.category);
              const catItems = category.items || [];
              const catDone = catItems.filter((i: any) => i.checked).length;

              return (
                <Animated.View
                  key={`cat-${category._id || catIndex}`}
                  entering={FadeInDown.delay(catIndex * 30)}
                >
                  <View
                    style={[
                      taskStyles(theme).wrapper,
                      {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.isDark
                          ? 'rgba(255, 255, 255, 0.08)'
                          : 'rgba(0, 0, 0, 0.06)',
                      },
                    ]}
                  >
                    {/* Category Header */}
                    <View
                      style={[
                        taskStyles(theme).catHeader,
                        {
                          borderBottomColor: theme.isDark
                            ? 'rgba(255, 255, 255, 0.06)'
                            : 'rgba(0, 0, 0, 0.05)',
                        },
                      ]}
                    >
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <View
                          style={[
                            taskStyles(theme).catIconBox,
                            {
                              backgroundColor: `${catConfig.color}14`,
                              borderColor: `${catConfig.color}24`,
                            },
                          ]}
                        >
                          <AppIcon
                            name={catConfig.icon as any}
                            size={13}
                            color={catConfig.color}
                          />
                        </View>
                        <Text
                          style={[
                            taskStyles(theme).catTitle,
                            { color: theme.colors.textPrimary },
                          ]}
                        >
                          {category.category}
                        </Text>
                      </View>
                      <View
                        style={[
                          taskStyles(theme).catCountPill,
                          { backgroundColor: `${catConfig.color}12` },
                        ]}
                      >
                        <Text
                          style={[
                            taskStyles(theme).catCountText,
                            { color: catConfig.color },
                          ]}
                        >
                          {catDone}/{catItems.length}
                        </Text>
                      </View>
                    </View>

                    {/* Items List */}
                    <View style={taskStyles(theme).list}>
                      {catItems.map((entry: any, itemIndex: number) => (
                        <Animated.View
                          key={`pack-${category._id}-${entry._id || itemIndex}`}
                          entering={FadeInDown.delay(itemIndex * 15)}
                          layout={LinearTransition.springify()}
                        >
                          <View
                            style={[
                              taskStyles(theme).row,
                              {
                                borderBottomColor: theme.isDark
                                  ? 'rgba(255, 255, 255, 0.04)'
                                  : 'rgba(0, 0, 0, 0.04)',
                                borderBottomWidth:
                                  itemIndex === catItems.length - 1 ? 0 : 1,
                              },
                            ]}
                          >
                            {/* Checkbox — Direct, highly responsive press target */}
                            <Pressable
                              hitSlop={10}
                              onPress={() => {
                                haptics.selection();
                                togglePackingItem({
                                  categoryId: category._id || category.category,
                                  itemId: entry._id || entry.name,
                                });
                              }}
                              style={[
                                taskStyles(theme).checkbox,
                                entry.checked
                                  ? {
                                      backgroundColor: '#10B981',
                                      borderColor: '#10B981',
                                    }
                                  : {
                                      backgroundColor: theme.isDark
                                        ? 'rgba(255, 255, 255, 0.06)'
                                        : 'rgba(0, 0, 0, 0.04)',
                                      borderColor: theme.isDark
                                        ? 'rgba(255, 255, 255, 0.22)'
                                        : 'rgba(0, 0, 0, 0.18)',
                                    },
                              ]}
                              accessibilityRole="checkbox"
                              accessibilityState={{ checked: !!entry.checked }}
                              accessibilityLabel={`Mark ${entry.name} as ${entry.checked ? 'unpacked' : 'packed'}`}
                            >
                              {entry.checked && (
                                <AppIcon
                                  name="check"
                                  size={12}
                                  color="#FFFFFF"
                                />
                              )}
                            </Pressable>

                            {/* Item Name — Clickable to toggle */}
                            <Pressable
                              style={{ flex: 1, paddingVertical: 3 }}
                              onPress={() => {
                                haptics.selection();
                                togglePackingItem({
                                  categoryId: category._id || category.category,
                                  itemId: entry._id || entry.name,
                                });
                              }}
                            >
                              <Text
                                style={[
                                  taskStyles(theme).taskText,
                                  { color: theme.colors.textPrimary },
                                  entry.checked && {
                                    color: theme.colors.textTertiary,
                                    textDecorationLine: 'line-through',
                                  },
                                ]}
                                numberOfLines={1}
                              >
                                {entry.name}
                              </Text>
                            </Pressable>

                            {entry.quantity > 1 && (
                              <View
                                style={[
                                  taskStyles(theme).qtyPill,
                                  {
                                    backgroundColor: theme.isDark
                                      ? 'rgba(255, 255, 255, 0.08)'
                                      : 'rgba(0, 0, 0, 0.05)',
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    taskStyles(theme).qtyText,
                                    { color: theme.colors.textSecondary },
                                  ]}
                                >
                                  × {entry.quantity}
                                </Text>
                              </View>
                            )}

                            {entry.priority === 'essential' && (
                              <View
                                style={[
                                  taskStyles(theme).priorityPill,
                                  {
                                    backgroundColor: 'rgba(239, 68, 68, 0.12)',
                                    borderColor: 'rgba(239, 68, 68, 0.25)',
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    taskStyles(theme).priorityText,
                                    { color: '#EF4444' },
                                  ]}
                                >
                                  MUST
                                </Text>
                              </View>
                            )}

                            <Pressable
                              onPress={() =>
                                deletePackingItem({
                                  categoryId: category._id || category.category,
                                  itemId: entry._id || entry.name,
                                })
                              }
                              style={taskStyles(theme).actionBtn}
                              hitSlop={8}
                              accessibilityLabel={`Delete ${entry.name}`}
                            >
                              <AppIcon
                                name="trash-2"
                                size={13}
                                color={theme.colors.textTertiary}
                              />
                            </Pressable>
                          </View>
                        </Animated.View>
                      ))}
                    </View>
                  </View>
                </Animated.View>
              );
            })}
          </View>
        )}
      </View>
    </Animated.View>
  );

  // 5. CONTACTS VIEW
  const renderContacts = () => (
    <Animated.View entering={FadeIn} style={{ gap: 14 }}>
      <SectionHeader
        title="Directory & Emergency"
        icon="users"
        iconColor={theme.colors.success}
        count={contacts.length}
        action={{ label: 'Add Contact', onPress: () => openWizard('contact') }}
      />
      {contacts.length === 0 ? (
        <EmptyState
          icon="phone"
          title="Directory Empty"
          description="Keep emergency contacts, hotels, embassies, and insurance info at hand."
          actionLabel="Add Contact"
          onAction={() => openWizard('contact')}
        />
      ) : (
        <View style={contactListStyles(isDesktop)}>
          {contacts.map((contact: IContact) => (
            <View
              key={contact._id}
              style={{
                flex: isDesktop ? 1 : undefined,
                minWidth: isDesktop ? 320 : undefined,
              }}
            >
              <ContactCard
                contact={contact}
                onEdit={() => openWizard('contact', contact)}
                onDelete={() => {
                  Alert.alert('Delete Contact', 'Are you sure?', [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Delete',
                      style: 'destructive',
                      onPress: () => deleteContact(contact._id!),
                    },
                  ]);
                }}
                onSetPrimary={() =>
                  setPrimaryContact({
                    contactId: contact._id!,
                    type: contact.type,
                  })
                }
                showSetPrimary={
                  !contact.isPrimary &&
                  contacts.filter((c: IContact) => c.type === contact.type)
                    .length > 1
                }
              />
            </View>
          ))}
        </View>
      )}
    </Animated.View>
  );

  // Active Tab Switcher
  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'Overview':
        return renderOverview();
      case 'Itinerary':
        return renderItinerary();
      case 'Bookings':
        return renderBookings();
      case 'Packing':
        return renderPacking();
      case 'Contacts':
        return renderContacts();
      default:
        return renderItinerary();
    }
  };

  // ─── DESKTOP WORKSPACE LAYOUT ──────────────────────────────────
  const shouldShowDesktopSidebar = !hideSideColumn && showHero && isDesktop;

  const renderDesktopLayout = () => (
    <View style={layoutStyles(theme).desktopContainer}>
      {/* Center Feed / Active Tab Content */}
      <View style={layoutStyles(theme).desktopMainCol}>
        {renderActiveTabContent()}
      </View>

      {/* Right Context Sidebar (Overview / Quick Glance) */}
      {shouldShowDesktopSidebar && activeTab !== 'Overview' && (
        <View style={layoutStyles(theme).desktopSideCol}>
          {/* Readiness Mini Card */}
          <PlannerProgressCard
            planningProgress={plan.planningProgress?.overall || 0}
            bookingsCount={bookingsCount}
            bookingsTotal={4}
            packingProgress={packProgress}
            tasksCompleted={checkDone}
            tasksTotal={checkItems.length}
          />

          {/* Quick Budget Tile */}
          <BudgetSummaryCard
            total={budget.total}
            spent={budget.spent}
            currency={budget.currency}
            onEdit={() => openWizard('budget')}
            onSetReminder={() => {}}
            breakdown={[
              {
                label: 'Flights',
                value: budget.flights,
                icon: 'send',
                color: theme.colors.info,
              },
              {
                label: 'Hotels',
                value: budget.accommodation,
                icon: 'hotel',
                color: theme.colors.warning,
              },
              {
                label: 'Transport',
                value: budget.transport,
                icon: 'truck',
                color: theme.colors.success,
              },
            ]}
          />

          {/* Quick Notepad Widget */}
          <View
            style={[
              layoutStyles(theme).notepadCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.isDark
                  ? 'rgba(255, 255, 255, 0.08)'
                  : 'rgba(0, 0, 0, 0.06)',
              },
            ]}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                marginBottom: 6,
              }}
            >
              <AppIcon
                name="file-text"
                size={12}
                color={theme.colors.primary}
              />
              <Text
                style={[
                  layoutStyles(theme).sideNotepadTitle,
                  { color: theme.colors.textPrimary },
                ]}
              >
                Quick Notes
              </Text>
            </View>
            <TextInput
              style={[
                layoutStyles(theme).sideNotesInput,
                {
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontFamily.sans,
                },
              ]}
              multiline
              placeholder="Jot down notes..."
              placeholderTextColor={theme.colors.textTertiary}
              value={notesText}
              onChangeText={setNotesText}
              onBlur={() => updatePlan({ notes: notesText })}
            />
          </View>
        </View>
      )}
    </View>
  );

  // ─── RENDER MAIN ───────────────────────────────────────────────
  const contentBody = shouldShowDesktopSidebar
    ? renderDesktopLayout()
    : renderActiveTabContent();

  return (
    <View style={layoutStyles(theme).root}>
      {showHero && trip && (
        <TripHero
          plan={plan}
          coverImage={trip.coverImage}
          tripName={trip.title}
          startDate={trip.startDate}
          endDate={trip.endDate}
        />
      )}

      {/* Top Segmented Navigation */}
      <View style={layoutStyles(theme).tabBarWrapper}>
        <PremiumSegmentedTabs
          tabs={tabsWithBadges}
          activeTab={activeTab}
          onChange={tab => {
            haptics.light();
            setActiveTab(tab);
          }}
          variant="secondary"
        />
      </View>

      {/* Main Content Area */}
      {scrollEnabled ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            layoutStyles(theme).scrollContent,
            { paddingHorizontal: isDesktop ? 24 : 16 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.colors.primary}
              colors={[theme.colors.primary]}
              progressBackgroundColor={theme.colors.surface}
            />
          }
        >
          {contentBody}
        </ScrollView>
      ) : (
        <View
          style={{
            paddingHorizontal: isDesktop ? 24 : 16,
            paddingBottom: 40,
            width: '100%',
            minWidth: 0,
          }}
        >
          {contentBody}
        </View>
      )}

      {/* Modal Wizard Form */}
      {wizardConfig && (
        <PremiumWizardForm
          visible={!!wizardConfig}
          title={wizardConfig.title}
          icon={wizardConfig.icon}
          iconColor={wizardConfig.iconColor}
          fields={wizardConfig.fields}
          onClose={() => {
            setWizardConfig(null);
            setEditingContact(null);
          }}
          onSave={wizardConfig.onSave}
          initialValues={wizardConfig.initialValues}
          isLoading={isMutating}
        />
      )}

      {/* Activation Modal */}
      <Modal visible={showActivationModal} transparent animationType="fade">
        <View style={modalStyles(theme).overlay}>
          <Animated.View
            entering={ZoomIn.springify()}
            style={[
              modalStyles(theme).container,
              { backgroundColor: theme.colors.surface },
            ]}
          >
            <View
              style={[
                modalStyles(theme).iconCircle,
                { backgroundColor: `${theme.colors.primary}18` },
              ]}
            >
              <AppIcon name="zap" size={26} color={theme.colors.primary} />
            </View>
            <Text
              style={[
                modalStyles(theme).title,
                { color: theme.colors.textPrimary },
              ]}
            >
              Activate Your Trip
            </Text>
            <Text
              style={[
                modalStyles(theme).subtitle,
                { color: theme.colors.textSecondary },
              ]}
            >
              This will transition your itinerary into active mode and unlock
              real-time trip alerts.
            </Text>
            <View style={modalStyles(theme).btnRow}>
              <Pressable
                onPress={() => setShowActivationModal(false)}
                style={[
                  modalStyles(theme).cancelBtn,
                  { borderColor: theme.colors.borderLight },
                ]}
              >
                <Text
                  style={[
                    modalStyles(theme).cancelBtnText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  haptics.medium();
                  activateTrip();
                  setShowActivationModal(false);
                }}
                style={[
                  modalStyles(theme).confirmBtn,
                  { backgroundColor: theme.colors.primary },
                ]}
              >
                <AppIcon name="zap" size={14} color="#FFFFFF" />
                <Text style={modalStyles(theme).confirmBtnText}>
                  Activate Now
                </Text>
              </Pressable>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────
const contactListStyles = (isDesktop: boolean) => ({
  flexDirection: isDesktop ? ('row' as const) : ('column' as const),
  flexWrap: isDesktop ? ('wrap' as const) : ('nowrap' as const),
  gap: 8,
});

function headerStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    left: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      flex: 1,
    },
    iconBox: {
      width: 26,
      height: 26,
      borderRadius: 7,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: -0.2,
    },
    countPill: {
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: 999,
    },
    countText: {
      fontSize: 10,
      fontWeight: '700',
    },
    actionBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 7,
      borderWidth: 1,
    },
    actionLabel: {
      fontSize: 11,
      fontWeight: '600',
    },
  });
}

function contactStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      borderRadius: 12,
      borderWidth: 1,
      padding: 12,
      gap: 10,
    },
    mainRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    avatar: {
      width: 34,
      height: 34,
      borderRadius: 10,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    infoCol: {
      flex: 1,
      gap: 2,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    nameText: {
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: -0.2,
    },
    primaryPill: {
      backgroundColor: 'rgba(37, 99, 235, 0.12)',
      paddingHorizontal: 5,
      paddingVertical: 1,
      borderRadius: 4,
    },
    primaryText: {
      fontSize: 9,
      fontWeight: '800',
      color: '#3B82F6',
      letterSpacing: 0.3,
    },
    typeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    typeText: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.4,
    },
    relationText: {
      fontSize: 11,
      fontWeight: '500',
    },
    actionGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    iconBtn: {
      padding: 5,
      borderRadius: 6,
    },
    detailsStrip: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      paddingTop: 8,
      borderTopWidth: 1,
    },
    linkPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 7,
      paddingVertical: 3,
      borderRadius: 6,
      backgroundColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.04)'
        : 'rgba(0, 0, 0, 0.03)',
    },
    linkText: {
      fontSize: 11,
      fontWeight: '500',
    },
  });
}

function taskStyles(theme: Theme) {
  return StyleSheet.create({
    wrapper: {
      borderRadius: 12,
      borderWidth: 1,
      overflow: 'hidden',
    },
    progressStrip: {
      padding: 12,
      gap: 6,
      borderBottomWidth: 1,
    },
    progressLabel: {
      fontSize: 11,
      fontWeight: '600',
    },
    progressPill: {
      paddingHorizontal: 7,
      paddingVertical: 1.5,
      borderRadius: 999,
      backgroundColor: 'rgba(234, 88, 12, 0.12)',
    },
    progressPillText: {
      fontSize: 10,
      fontWeight: '800',
      color: '#EA580C',
    },
    progressTrack: {
      height: 4,
      borderRadius: 2,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 2,
    },
    list: {
      paddingHorizontal: 12,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 9,
      gap: 10,
    },
    checkbox: {
      width: 20,
      height: 20,
      borderRadius: 6,
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
      ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : {}),
    },
    taskText: {
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    dueRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
    },
    dueText: {
      fontSize: 10,
      fontWeight: '500',
    },
    priorityPill: {
      paddingHorizontal: 6,
      paddingVertical: 1.5,
      borderRadius: 4,
      borderWidth: 1,
    },
    priorityText: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 0.3,
    },
    actionBtn: {
      padding: 6,
      borderRadius: 6,
      alignItems: 'center',
      justifyContent: 'center',
      ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : {}),
    },
    topActionBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 3.5,
      borderRadius: 6,
      borderWidth: 1,
    },
    topActionText: {
      fontSize: 10,
      fontWeight: '700',
    },
    catHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderBottomWidth: 1,
    },
    catIconBox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    catTitle: {
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: -0.2,
    },
    catCountPill: {
      paddingHorizontal: 6,
      paddingVertical: 1.5,
      borderRadius: 999,
    },
    catCountText: {
      fontSize: 10,
      fontWeight: '700',
    },
    qtyPill: {
      paddingHorizontal: 5,
      paddingVertical: 1,
      borderRadius: 4,
    },
    qtyText: {
      fontSize: 10,
      fontWeight: '700',
    },
  });
}

function layoutStyles(theme: Theme) {
  return StyleSheet.create({
    root: { flex: 1 },
    centerContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 40,
    },
    loadingText: { fontSize: 13, fontWeight: '500', marginTop: 12 },
    tabBarWrapper: {
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 10,
    },
    scrollContent: {
      paddingBottom: 100,
    },

    // Desktop Split Pane
    desktopContainer: {
      flexDirection: 'row',
      gap: 20,
      alignItems: 'flex-start',
      width: '100%',
      minWidth: 0,
    },
    desktopMainCol: {
      flex: 1,
      width: '100%',
      minWidth: 0,
    },
    desktopSideCol: {
      width: 300,
      flexShrink: 0,
      gap: 14,
      position: Platform.OS === 'web' ? ('sticky' as any) : 'relative',
      top: Platform.OS === 'web' ? 16 : 0,
    },

    // Launch Banner
    launchBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      gap: 12,
    },
    launchIcon: {
      width: 32,
      height: 32,
      borderRadius: 9,
      alignItems: 'center',
      justifyContent: 'center',
    },
    launchTitle: {
      fontSize: 13,
      fontWeight: '700',
    },
    launchSub: {
      fontSize: 11,
      fontWeight: '400',
    },
    launchBtn: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 7,
    },
    launchBtnText: {
      fontSize: 11,
      fontWeight: '700',
      color: '#FFFFFF',
    },

    // Notepad
    notepadCard: {
      borderRadius: 12,
      borderWidth: 1,
      padding: 12,
      gap: 6,
    },
    notesInput: {
      minHeight: 90,
      fontSize: 13,
      lineHeight: 20,
      textAlignVertical: 'top',
    },
    notesFooter: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
    },
    notesAutoSave: {
      fontSize: 10,
      fontWeight: '500',
    },
    sideNotepadTitle: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.3,
      textTransform: 'uppercase',
    },
    sideNotesInput: {
      minHeight: 70,
      fontSize: 12,
      lineHeight: 18,
      textAlignVertical: 'top',
    },

    // Reminders
    emptyReminders: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 12,
      borderRadius: 10,
      borderWidth: 1,
    },
    emptyRemindersText: {
      fontSize: 11,
      fontWeight: '500',
      flex: 1,
    },
    reminderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 10,
      borderRadius: 10,
      borderWidth: 1,
    },
    reminderTitle: {
      fontSize: 12,
      fontWeight: '600',
    },
    reminderMsg: {
      fontSize: 10,
      fontWeight: '400',
    },
    activeBadge: {
      backgroundColor: 'rgba(16, 185, 129, 0.12)',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
    },
    activeBadgeText: {
      fontSize: 9,
      fontWeight: '800',
      color: '#10B981',
    },

    // Itinerary Header
    itineraryHeaderBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 10,
    },
    itineraryTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      flex: 1,
    },
    tabIconBox: {
      width: 26,
      height: 26,
      borderRadius: 7,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    itineraryTitle: {
      fontSize: 14,
      fontWeight: '700',
      letterSpacing: -0.2,
    },
    dayCountPill: {
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: 999,
    },
    dayCountText: {
      fontSize: 10,
      fontWeight: '800',
    },
    aiPlanBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: 7,
      borderWidth: 1,
    },
    aiPlanText: {
      fontSize: 11,
      fontWeight: '700',
    },
    addDayBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 7,
    },
    addDayBtnText: {
      fontSize: 11,
      fontWeight: '700',
      color: '#FFFFFF',
    },

    // Day Chips
    dayChip: {
      paddingHorizontal: 10,
      paddingVertical: 4.5,
      borderRadius: 7,
      borderWidth: 1,
    },
    dayChipText: {
      fontSize: 11,
      fontWeight: '600',
    },
  });
}

function modalStyles(theme: Theme) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.55)',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    container: {
      width: '100%',
      maxWidth: 380,
      borderRadius: 16,
      padding: 24,
      alignItems: 'center',
      gap: 12,
      borderWidth: 1,
      borderColor: theme.isDark
        ? 'rgba(255, 255, 255, 0.1)'
        : 'rgba(0, 0, 0, 0.08)',
    },
    iconCircle: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 4,
    },
    title: {
      fontSize: 17,
      fontWeight: '700',
      textAlign: 'center',
      letterSpacing: -0.3,
    },
    subtitle: {
      fontSize: 13,
      fontWeight: '400',
      textAlign: 'center',
      lineHeight: 19,
    },
    btnRow: {
      flexDirection: 'row',
      gap: 8,
      width: '100%',
      marginTop: 8,
    },
    cancelBtn: {
      flex: 1,
      paddingVertical: 9,
      borderRadius: 8,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelBtnText: {
      fontSize: 13,
      fontWeight: '600',
    },
    confirmBtn: {
      flex: 1,
      flexDirection: 'row',
      paddingVertical: 9,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    confirmBtnText: {
      fontSize: 13,
      fontWeight: '700',
      color: '#FFFFFF',
    },
  });
}

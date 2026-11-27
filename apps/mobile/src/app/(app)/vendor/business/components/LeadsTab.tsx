import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Platform,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import AppIcon from '../../../../../components/common/AppIcon';
import { Badge } from '../../../../../components/ui/Badge';
import { EmptyState } from '../../../../../components/ui/EmptyState';
import { formatDate } from '../../../../../utils/formatters';
import { haptics } from '../../../../../utils/haptics';

interface LeadsTabProps {
  leads: any[];
}

type LeadFilter = 'ALL' | 'CALLS' | 'WHATSAPP' | 'DIRECTIONS';

export function LeadsTab({ leads }: LeadsTabProps) {
  const theme = useTheme();
  const [filter, setFilter] = useState<LeadFilter>('ALL');

  const safeLeads: any[] = useMemo(() => {
    if (Array.isArray(leads)) return leads;
    const raw = leads as any;
    if (Array.isArray(raw?.leads)) return raw.leads;
    if (Array.isArray(raw?.data)) return raw.data;
    return [];
  }, [leads]);

  const counts = useMemo(() => {
    return {
      all: safeLeads.length,
      calls: safeLeads.filter(l => {
        const t = (l?.type || l?.interactionType || '').toUpperCase();
        return t.includes('CALL');
      }).length,
      whatsapp: safeLeads.filter(l => {
        const t = (l?.type || l?.interactionType || '').toUpperCase();
        return t.includes('WHATSAPP');
      }).length,
      directions: safeLeads.filter(l => {
        const t = (l?.type || l?.interactionType || '').toUpperCase();
        return (
          t.includes('DIRECTION') || t.includes('NAV') || t.includes('MAP')
        );
      }).length,
    };
  }, [safeLeads]);

  const filteredLeads = useMemo(() => {
    return safeLeads.filter(l => {
      if (!l) return false;
      const t = (l?.type || l?.interactionType || '').toUpperCase();
      if (filter === 'ALL') return true;
      if (filter === 'CALLS') return t.includes('CALL');
      if (filter === 'WHATSAPP') return t.includes('WHATSAPP');
      if (filter === 'DIRECTIONS') {
        return (
          t.includes('DIRECTION') || t.includes('NAV') || t.includes('MAP')
        );
      }
      return true;
    });
  }, [safeLeads, filter]);

  return (
    <View style={styles.container}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          Customer Inquiries & Leads ({safeLeads.length})
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Travelers who tapped your direct call, WhatsApp, or map directions
        </Text>
      </View>

      {/* Filter Tabs Strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterStrip}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.selection();
            setFilter('ALL');
          }}
          style={[
            styles.filterTab,
            {
              backgroundColor:
                filter === 'ALL' ? theme.colors.primary : theme.colors.surface,
              borderColor:
                filter === 'ALL'
                  ? theme.colors.primary
                  : theme.colors.borderLight,
            },
          ]}
        >
          <Text
            style={[
              styles.filterTabText,
              {
                color:
                  filter === 'ALL'
                    ? theme.colors.textInverse
                    : theme.colors.textPrimary,
              },
            ]}
          >
            All ({counts.all})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.selection();
            setFilter('CALLS');
          }}
          style={[
            styles.filterTab,
            {
              backgroundColor:
                filter === 'CALLS'
                  ? theme.colors.primary
                  : theme.colors.surface,
              borderColor:
                filter === 'CALLS'
                  ? theme.colors.primary
                  : theme.colors.borderLight,
            },
          ]}
        >
          <Text
            style={[
              styles.filterTabText,
              {
                color:
                  filter === 'CALLS'
                    ? theme.colors.textInverse
                    : theme.colors.textPrimary,
              },
            ]}
          >
            Calls ({counts.calls})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.selection();
            setFilter('WHATSAPP');
          }}
          style={[
            styles.filterTab,
            {
              backgroundColor:
                filter === 'WHATSAPP'
                  ? theme.colors.primary
                  : theme.colors.surface,
              borderColor:
                filter === 'WHATSAPP'
                  ? theme.colors.primary
                  : theme.colors.borderLight,
            },
          ]}
        >
          <Text
            style={[
              styles.filterTabText,
              {
                color:
                  filter === 'WHATSAPP'
                    ? theme.colors.textInverse
                    : theme.colors.textPrimary,
              },
            ]}
          >
            WhatsApp ({counts.whatsapp})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.selection();
            setFilter('DIRECTIONS');
          }}
          style={[
            styles.filterTab,
            {
              backgroundColor:
                filter === 'DIRECTIONS'
                  ? theme.colors.primary
                  : theme.colors.surface,
              borderColor:
                filter === 'DIRECTIONS'
                  ? theme.colors.primary
                  : theme.colors.borderLight,
            },
          ]}
        >
          <Text
            style={[
              styles.filterTabText,
              {
                color:
                  filter === 'DIRECTIONS'
                    ? theme.colors.textInverse
                    : theme.colors.textPrimary,
              },
            ]}
          >
            Directions ({counts.directions})
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Leads Feed */}
      {filteredLeads.length === 0 ? (
        <EmptyState
          icon="activity"
          title={`No ${filter !== 'ALL' ? filter.toLowerCase() : 'customer'} interactions`}
          description={
            filter === 'ALL'
              ? 'When travelers call, message, or request directions to your business, their intent logs will show here.'
              : `There are currently no customer inquiries matching the "${filter.toLowerCase()}" filter.`
          }
          actionLabel={filter !== 'ALL' ? 'Show All Leads' : undefined}
          onAction={filter !== 'ALL' ? () => setFilter('ALL') : undefined}
        />
      ) : (
        filteredLeads.map((lead: any, idx: number) => {
          if (!lead) return null;
          const type = (
            lead?.type ||
            lead?.interactionType ||
            'INTERACTION'
          ).toUpperCase();
          const isCall = type.includes('CALL');
          const isWhatsApp = type.includes('WHATSAPP');

          return (
            <View
              key={lead.id || idx}
              style={[
                styles.leadCard,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <View style={styles.cardRow}>
                <View
                  style={[
                    styles.iconCircle,
                    {
                      backgroundColor: isWhatsApp
                        ? theme.colors.successBg
                        : isCall
                          ? theme.colors.infoLight
                          : theme.colors.primaryBg,
                    },
                  ]}
                >
                  <AppIcon
                    name={
                      isWhatsApp
                        ? 'message-circle'
                        : isCall
                          ? 'phone'
                          : 'navigation'
                    }
                    size={16}
                    color={
                      isWhatsApp
                        ? theme.colors.success
                        : isCall
                          ? theme.colors.info
                          : theme.colors.primary
                    }
                  />
                </View>

                <View style={styles.infoCol}>
                  <Text
                    style={[
                      styles.leadTitle,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    {isCall
                      ? 'Direct Phone Call'
                      : isWhatsApp
                        ? 'WhatsApp Concierge Inquiry'
                        : 'Map Navigation Routing'}
                  </Text>
                  <Text
                    style={[
                      styles.leadDate,
                      { color: theme.colors.textTertiary },
                    ]}
                  >
                    Logged:{' '}
                    {lead.createdAt ? formatDate(lead.createdAt) : 'Recent'}
                  </Text>
                </View>

                <Badge label={lead.status || 'NEW LEAD'} variant="verified" />
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  headerRow: {
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  filterStrip: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
    marginBottom: 6,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: '700',
  },
  leadCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCol: {
    flex: 1,
  },
  leadTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  leadDate: {
    fontSize: 11,
    marginTop: 2,
  },
});

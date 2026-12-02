import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { Card } from '../../../../components/ui/Card';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';
import AppIcon from '../../../../components/common/AppIcon';
import { BusinessCard } from '../../../../components/local';
import { useOrganizationPortfolio } from '../../../../hooks/useLocal';
import type { Business } from '../../../../types/local.types';

export default function OrganizationPortfolioScreen() {
  const theme = useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const {
    data: org,
    isLoading,
    error,
    refetch,
  } = useOrganizationPortfolio(slug);

  const isLegalVerified =
    org?.legalStatus === 'VERIFIED' || org?.legalStatus === 'APPROVED';

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[styles.topBar, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: theme.colors.surface }]}
        >
          <AppIcon
            name="arrow-left"
            size={20}
            color={theme.colors.textPrimary}
          />
        </TouchableOpacity>
        <Typography
          variant="subtitle"
          weight="bold"
          color="textPrimary"
          numberOfLines={1}
        >
          Operator Portfolio
        </Typography>
        <View style={styles.backBtnSpacer} />
      </View>

      {isLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Typography
            variant="bodySm"
            color="textSecondary"
            style={styles.stateSpacer}
          >
            Loading verified operator portfolio...
          </Typography>
        </View>
      ) : error || !org ? (
        <View style={styles.centerState}>
          <AppIcon
            name="building-2"
            size={40}
            color={theme.colors.textTertiary}
          />
          <Typography
            variant="subtitle"
            weight="bold"
            color="textPrimary"
            style={styles.stateSpacer}
          >
            Portfolio Unavailable
          </Typography>
          <Typography
            variant="bodySm"
            color="textSecondary"
            style={styles.centerText}
          >
            This vendor portfolio could not be loaded or is not active in the
            current region.
          </Typography>
          <Button
            title="Retry"
            size="sm"
            onPress={() => refetch()}
            style={styles.retryBtn}
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Card variant="elevated" style={styles.heroCard}>
            <View style={styles.orgHeaderRow}>
              {org.logoUrl ? (
                <Image source={{ uri: org.logoUrl }} style={styles.orgLogo} />
              ) : (
                <View
                  style={[
                    styles.orgLogoFallback,
                    { backgroundColor: theme.colors.primaryBg },
                  ]}
                >
                  <Typography variant="h2" weight="bold" color="primary">
                    {org.displayName.charAt(0).toUpperCase()}
                  </Typography>
                </View>
              )}

              <View style={styles.orgTitleCol}>
                <Typography variant="h2" weight="bold" color="textPrimary">
                  {org.displayName}
                </Typography>
                {org.legalName ? (
                  <Typography variant="caption" color="textSecondary">
                    Registered Entity: {org.legalName}
                  </Typography>
                ) : null}
                <View style={styles.badgeRow}>
                  <Badge
                    label={
                      isLegalVerified
                        ? 'KYC Verified Operator'
                        : org.legalStatus
                    }
                    variant={isLegalVerified ? 'verified' : 'neutral'}
                  />
                  <Badge
                    label={`${org.yearsActive} yr${org.yearsActive === 1 ? '' : 's'} active`}
                    variant="info"
                  />
                </View>
              </View>
            </View>

            {org.bio ? (
              <Typography
                variant="bodySm"
                color="textSecondary"
                style={styles.bioText}
              >
                {org.bio}
              </Typography>
            ) : null}

            <View
              style={[
                styles.statsBar,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <View style={styles.statCell}>
                <Typography variant="title" weight="bold" color="textPrimary">
                  {org.aggregateRating > 0
                    ? org.aggregateRating.toFixed(1)
                    : 'New'}{' '}
                  ★
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Aggregate Rating
                </Typography>
              </View>
              <View
                style={[
                  styles.statDivider,
                  { backgroundColor: theme.colors.border },
                ]}
              />
              <View style={styles.statCell}>
                <Typography variant="title" weight="bold" color="textPrimary">
                  {org.totalVerifiedReviews}
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Verified Reviews
                </Typography>
              </View>
              <View
                style={[
                  styles.statDivider,
                  { backgroundColor: theme.colors.border },
                ]}
              />
              <View style={styles.statCell}>
                <Typography variant="title" weight="bold" color="textPrimary">
                  {org.businessesCount}
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Live Listings
                </Typography>
              </View>
            </View>
          </Card>

          <View style={styles.sectionHeader}>
            <Typography variant="subtitle" weight="bold" color="textPrimary">
              Businesses Operated by {org.displayName}
            </Typography>
            <Typography variant="caption" color="textSecondary">
              All verified listings under this portfolio
            </Typography>
          </View>

          {org.businesses.length === 0 ? (
            <Card variant="outlined" style={styles.emptyBizCard}>
              <Typography variant="bodySm" color="textSecondary">
                No active listings are currently published under this
                organization.
              </Typography>
            </Card>
          ) : (
            <View style={styles.bizList}>
              {org.businesses.map((biz: Business) => (
                <BusinessCard
                  key={biz.id}
                  business={biz}
                  onPress={() =>
                    router.push(`/(app)/explore/business/${biz.id}` as any)
                  }
                />
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnSpacer: {
    width: 38,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  stateSpacer: {
    marginTop: 12,
  },
  centerText: {
    textAlign: 'center',
    marginTop: 6,
  },
  retryBtn: {
    marginTop: 14,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 18,
  },
  heroCard: {
    gap: 14,
  },
  orgHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  orgLogo: {
    width: 58,
    height: 58,
    borderRadius: 16,
  },
  orgLogoFallback: {
    width: 58,
    height: 58,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orgTitleCol: {
    flex: 1,
    gap: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  bioText: {
    lineHeight: 20,
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
  },
  sectionHeader: {
    gap: 2,
  },
  emptyBizCard: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  bizList: {
    gap: 14,
  },
});

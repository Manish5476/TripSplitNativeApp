import React, { useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  StatusBar,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

// Clean Modular Storytelling Sections
import { LandingNavBar } from '../components/LandingNavBar';
import { PremiumHeroSection } from '../components/PremiumHeroSection';
import { StatRibbon } from '../components/StatRibbon';
import { ProblemTransformationSection } from '../components/ProblemTransformationSection';
import { ItineraryShowcase } from '../components/ItineraryShowcase';
import { ExpenseSplittingShowcase } from '../components/ExpenseSplittingShowcase';
import { MultiCurrencyShowcase } from '../components/MultiCurrencyShowcase';
import { AiReceiptShowcase } from '../components/AiReceiptShowcase';
import { SettlementShowcase } from '../components/SettlementShowcase';
import { FinanceShowcase } from '../components/FinanceShowcase';
import { SocialMemorySection } from '../components/SocialMemorySection';
import { RealProductUiSection } from '../components/RealProductUiSection';
import { MobileAppShowcase } from '../components/MobileAppShowcase';
import { TripWrappedShowcase } from '../components/TripWrappedShowcase';
import { PricingPreviewSection } from '../components/PricingPreviewSection';
import { FaqSection } from '../components/FaqSection';
import { FinalCtaBanner } from '../components/FinalCtaBanner';
import { LandingFooter } from '../components/LandingFooter';

export default function TripSplitLandingScreen() {
  const scrollRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();

  const handleStartTrip = () => {
    router.push('/(auth)/login');
  };

  const handleLogin = () => {
    router.push('/(auth)/login');
  };

  const handleGetApp = () => {
    router.push('/download');
  };

  const handleNavigateSection = (section: string) => {
    if (section === 'features') {
      router.push('/features');
    } else if (section === 'pricing') {
      router.push('/pricing');
    } else if (section === 'how-it-works') {
      router.push('/how-it-works');
    } else if (
      section === 'expenses' ||
      section === 'groups' ||
      section === 'expense-splitting'
    ) {
      router.push('/expense-splitting');
    } else if (section === 'settlements') {
      router.push('/settlements');
    } else if (section === 'faq') {
      router.push('/faq');
    } else {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  };

  return (
    <View style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FFFFFF"
        translucent={Platform.OS === 'android'}
      />

      {/* 1. Sticky Navigation Bar */}
      <LandingNavBar
        onLogin={handleLogin}
        onGetApp={handleGetApp}
        onNavigateSection={handleNavigateSection}
      />

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) },
        ]}
        showsVerticalScrollIndicator={false}
        bounces
      >
        {/* 2. Hero Section: Real Travel Photography Anchor + Realistic Floating Product UI */}
        <PremiumHeroSection
          onStartTrip={handleStartTrip}
          onSeeHowItWorks={() => handleNavigateSection('how-it-works')}
        />

        {/* 3. Core Product Promise: Travel Together, Track Everything, Split Fairly, Settle Easily */}
        <StatRibbon />

        {/* 4. How TripSplit Works (3 Clean Steps) */}
        <ProblemTransformationSection />

        {/* 5. Trip Planning Showcase: Travel Scene + Day 1 / Day 2 Itinerary UI */}
        <ItineraryShowcase />

        {/* 6. Expense Splitting Showcase: "Stop doing travel math in group chats" */}
        <ExpenseSplittingShowcase />

        {/* 7. Multi-Currency Live FX Engine (Actual Supported Feature) */}
        <MultiCurrencyShowcase />

        {/* 8. AI Receipt Itemizer (Actual Supported Feature) */}
        <AiReceiptShowcase />

        {/* 9. Settlement Showcase: "Know exactly who owes whom" (Manish, Rahul, Nehal) */}
        <SettlementShowcase />

        {/* 10. Personal Finance Showcase: Monthly spending & category budgets */}
        <FinanceShowcase />

        {/* 11. Social / Human Story: "Less calculating. More travelling." */}
        <SocialMemorySection />

        {/* 12. Real Product UI Section: Dashboard, Expenses & Settlement Composite */}
        <RealProductUiSection />

        {/* 13. Mobile App Showcase: 3 Premium Device Frames */}
        <MobileAppShowcase />

        {/* 14. Trip Wrapped & Memories (Actual Supported Feature) */}
        <TripWrappedShowcase />

        {/* 15. Transparent Membership & Pricing Preview (Free vs Pro) */}
        <PricingPreviewSection />

        {/* 16. FAQ: 8 Core Product Questions Answered */}
        <FaqSection />

        {/* 17. Final Emotional Travel Image + Admin Download CTA */}
        <FinalCtaBanner onStartTrip={handleStartTrip} />

        {/* 18. Minimalist Footer */}
        <LandingFooter onNavigateSection={handleNavigateSection} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scroll: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
  },
});

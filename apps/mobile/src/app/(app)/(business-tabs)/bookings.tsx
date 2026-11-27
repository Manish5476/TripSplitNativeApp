import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider';
import { BusinessShellHeader } from '../../../components/navigation/BusinessShellHeader';
import { VendorBookingsContent } from '../../../components/vendor/VendorBookingsContent';

export default function BusinessBookingsTabScreen() {
  const theme = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <BusinessShellHeader
        title="Bookings"
        subtitle="Requests & Reservations"
      />
      <VendorBookingsContent embedded />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
});

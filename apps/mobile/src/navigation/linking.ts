import { LinkingOptions } from '@react-navigation/native';

export const linking: LinkingOptions<ReactNavigation.RootParamList> = {
  prefixes: ['tripsplit://', 'https://wakeru.com', 'https://www.wakeru.com'],
  config: {
    screens: {
      Tabs: {
        screens: {
          Home: 'home',
          TripsTab: 'trips',
          ExpensesTab: 'expenses',
          FinanceTab: 'finance',
          NotificationsTab: 'notifications',
          ProfileTab: 'profile',
        },
      },
      TripDetails: 'trip/:id',
      ExpenseDetails: 'expense/:id',
      TripJoin: 'join/:code',
      Explore: 'explore',
      Bookings: 'bookings',
      VendorBookings: 'vendor/bookings',
      VendorHub: 'vendor',
    },
  },
};

export default linking;

import { LinkingOptions } from '@react-navigation/native';

export const linking: LinkingOptions<ReactNavigation.RootParamList> = {
  prefixes: [
    'wakeru://',
    'tripsplit://',
    'https://wakeru.net',
    'https://www.wakeru.net',
  ],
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
      CommunityPlans: 'community',
      CommunityBlueprintDetail: 'blueprint/:slug',
      Explore: 'explore',
      Bookings: 'bookings',
      VendorBookings: 'vendor/bookings',
      VendorHub: 'vendor',
    },
  },
};

export default linking;

import React from 'react';
import { BusinessThemeScope } from '@tripsplit/design-system';
import { VendorBookingsContent } from '../../../components/vendor/VendorBookingsContent';
import {
  classifyVendorInboxBookings,
  VendorInboxFilterGroup,
} from '../../../utils/bookingHelpers';

export { classifyVendorInboxBookings };
export type { VendorInboxFilterGroup };

export default function VendorBookingsScreen() {
  return (
    <BusinessThemeScope>
      <VendorBookingsContent />
    </BusinessThemeScope>
  );
}

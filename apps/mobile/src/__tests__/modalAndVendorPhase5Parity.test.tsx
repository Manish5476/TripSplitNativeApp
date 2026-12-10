import React from 'react';
import { Text, View } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('react-native-reanimated', () => {
  const ReactMock = require('react');
  const { View: RNView } = require('react-native');
  return {
    __esModule: true,
    default: {
      View: ({ children, style, ...rest }: any) =>
        ReactMock.createElement(RNView, { style, ...rest }, children),
      createAnimatedComponent: (Comp: any) => Comp,
    },
    useSharedValue: (v: number) => ({ value: v }),
    useAnimatedStyle: (fn: () => any) => fn(),
    useReducedMotion: () => true,
    withTiming: (val: number, _cfg?: any, cb?: (done: boolean) => void) => {
      if (typeof cb === 'function') cb(true);
      return val;
    },
    withSpring: (val: number) => val,
    runOnJS: (fn: (...args: any[]) => any) => fn,
    Easing: {
      out: (f: any) => f,
      in: (f: any) => f,
      cubic: () => 0,
    },
  };
});

jest.mock('@gorhom/bottom-sheet', () => {
  const { View: RNView, ScrollView } = require('react-native');
  return {
    __esModule: true,
    default: RNView,
    BottomSheetModal: RNView,
    BottomSheetBackdrop: RNView,
    BottomSheetScrollView: ScrollView,
  };
});

jest.mock('../providers/ThemeProvider', () => ({
  useTheme: () => ({
    isDark: false,
    colors: {
      primary: '#2563EB',
      primaryBg: '#EFF6FF',
      surface: '#FFFFFF',
      surfaceElevated: '#F8FAFC',
      surfaceMuted: '#F1F5F9',
      background: '#FFFFFF',
      border: '#E2E8F0',
      borderLight: '#E2E8F0',
      borderStrong: '#CBD5E1',
      overlay: 'rgba(0,0,0,0.5)',
      textPrimary: '#0F172A',
      textSecondary: '#475569',
      textTertiary: '#94A3B8',
      textInverse: '#FFFFFF',
      negative: '#DC2626',
      warning: '#D97706',
      positive: '#059669',
      success: '#059669',
      danger: '#DC2626',
      info: '#2563EB',
      accent: '#2563EB',
      accentOn: '#FFFFFF',
    },
    typography: {
      fontFamily: { preset: 'system' },
      fontSize: {
        xs: 12,
        sm: 14,
        base: 16,
        lg: 18,
        xl: 20,
        '2xl': 24,
        '3xl': 30,
        '4xl': 36,
        '5xl': 48,
      },
      lineHeight: {
        tight: 1.2,
        normal: 1.4,
        relaxed: 1.5,
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
        black: '900',
      },
      letterSpacing: {
        tight: -0.4,
        normal: 0,
        widest: 1.6,
      },
    },
  }),
}));

jest.mock('../components/common/AppIcon', () => {
  const ReactMock = require('react');
  const { Text: RNText } = require('react-native');
  return function MockAppIcon({ name }: { name: string }) {
    return ReactMock.createElement(RNText, null, name);
  };
});

jest.mock('../utils/haptics', () => ({
  haptics: {
    light: jest.fn(),
    medium: jest.fn(),
    selection: jest.fn(),
  },
}));

jest.mock('../hooks/useLocal', () => ({
  useMasterBootstrap: () => ({
    activePriceUnits: [
      {
        id: 'pu1',
        slug: 'per_night',
        name: 'per night',
        description: 'Overnight stay rate',
        metadata: { serviceTypes: ['room'], categories: ['hotel'] },
      },
      {
        id: 'pu2',
        slug: 'per_person',
        name: 'per person',
        description: 'Per guest rate',
        metadata: { serviceTypes: ['tour', 'activity'] },
      },
    ],
    getOptionById: () => undefined,
    resolveLabel: (_item: any, _fb: any, def: string) => def,
  }),
}));

const mockGet = jest.fn().mockResolvedValue({ success: true, data: [] });
const mockPost = jest.fn().mockResolvedValue({ success: true, data: {} });
const mockPatch = jest.fn().mockResolvedValue({ success: true, data: {} });
const mockDelete = jest.fn().mockResolvedValue({ success: true, data: {} });
const mockUpload = jest.fn().mockResolvedValue({ success: true, data: {} });

jest.mock('../services/api/client', () => ({
  __esModule: true,
  ApiError: class MockApiError extends Error {
    statusCode: number;
    code: string;
    details?: any;
    constructor(m: string, s: number, c: string, d?: any) {
      super(m);
      this.statusCode = s;
      this.code = c;
      this.details = d;
    }
  },
  default: {
    get: (...args: any[]) => mockGet(...args),
    post: (...args: any[]) => mockPost(...args),
    patch: (...args: any[]) => mockPatch(...args),
    delete: (...args: any[]) => mockDelete(...args),
    upload: (...args: any[]) => mockUpload(...args),
  },
}));

import { BottomSheet } from '../components/ui/BottomSheet';
import { CenterDialog } from '../components/ui/CenterDialog';
import { MasterUnitDropdown } from '../components/vendor/MasterUnitDropdown';
import {
  resolveServiceStatusPresentation,
  resolveUnifiedBusinessLifecycle,
} from '../utils/statusModel';
import { localVendorApi } from '../services/api/local/vendor.api';
import { localAdminApi } from '../services/api/local/admin.api';

describe('Modal Stability & Mobile Vendor Phases 2-5 Parity', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('BottomSheet renders when initially mounted with visible=true and handles close/reopen without getting stuck', async () => {
    const onClose = jest.fn();
    const { getByText, rerender } = render(
      <BottomSheet visible={true} onClose={onClose} title="Quick Sheet">
        <View>
          <Text>Sheet Body Visible</Text>
        </View>
      </BottomSheet>,
    );

    expect(getByText('Quick Sheet')).toBeTruthy();
    expect(getByText('Sheet Body Visible')).toBeTruthy();

    rerender(
      <BottomSheet visible={false} onClose={onClose} title="Quick Sheet">
        <View>
          <Text>Sheet Body Visible</Text>
        </View>
      </BottomSheet>,
    );

    rerender(
      <BottomSheet visible={true} onClose={onClose} title="Quick Sheet">
        <View>
          <Text>Sheet Body Visible</Text>
        </View>
      </BottomSheet>,
    );

    await waitFor(() => expect(getByText('Sheet Body Visible')).toBeTruthy());
  });

  it('CenterDialog renders immediately when mounted with visible=true and dispatches primary action', () => {
    const onPrimary = jest.fn();
    const onClose = jest.fn();
    const { getByText, getByTestId } = render(
      <CenterDialog
        visible={true}
        onClose={onClose}
        title="Confirm Action"
        description="Proceed?"
        primaryAction={{ label: 'Yes', onPress: onPrimary }}
        testID="confirm-dlg"
      />,
    );

    expect(getByText('Confirm Action')).toBeTruthy();
    fireEvent.press(getByTestId('confirm-dlg-primary-btn'));
    expect(onPrimary).toHaveBeenCalledTimes(1);
  });

  it('MasterUnitDropdown inline mode selects billing unit without opening a nested Modal', () => {
    const onChange = jest.fn();
    const { getByLabelText, getByText, queryByText } = render(
      <MasterUnitDropdown
        value=""
        onChange={onChange}
        serviceType="room"
        businessCategory="hotel"
        inline
      />,
    );

    expect(queryByText('per night')).toBeNull();
    fireEvent.press(getByLabelText('Select master billing unit'));
    expect(getByText('per night')).toBeTruthy();
    fireEvent.press(getByText('per night'));
    expect(onChange).toHaveBeenCalledWith('per night');
    expect(queryByText('Overnight stay rate')).toBeNull();
  });

  it('statusModel resolves lifecycle & pending_review / rejected service states consistently', () => {
    expect(
      resolveUnifiedBusinessLifecycle({
        status: 'active',
        kycState: 'APPROVED_LIVE',
        verificationStatus: 'verified',
        isOpen: true,
      }).stage,
    ).toBe('live');

    expect(
      resolveUnifiedBusinessLifecycle({
        vendorStatus: 'SUSPENDED',
        status: 'suspended',
      }).stage,
    ).toBe('suspended');

    expect(
      resolveServiceStatusPresentation({ status: 'pending_review' }).label,
    ).toBe('Pending Review');
    expect(resolveServiceStatusPresentation({ status: 'rejected' }).label).toBe(
      'Changes Requested',
    );
  });

  it('localVendorApi & localAdminApi expose Phases 2-5 endpoints with expected contracts', async () => {
    await localVendorApi.getSetupChecklist('biz_1');
    expect(mockGet).toHaveBeenCalledWith(
      '/vendor/businesses/biz_1/setup-checklist',
    );

    await localVendorApi.sendPhoneOtp('+919876543210');
    expect(mockPost).toHaveBeenCalledWith('/vendor/phone/otp/send', {
      phone: '+919876543210',
    });

    await localVendorApi.verifyPhoneOtp('123456', '+919876543210');
    expect(mockPost).toHaveBeenCalledWith('/vendor/phone/otp/verify', {
      code: '123456',
      phone: '+919876543210',
    });

    await localVendorApi.inviteBusinessMember('biz_1', {
      email: 'staff@wakeru.net',
      role: 'staff',
    });
    expect(mockPost).toHaveBeenCalledWith('/vendor/businesses/biz_1/members', {
      email: 'staff@wakeru.net',
      role: 'staff',
    });

    await localVendorApi.createSupportTicket({
      businessId: 'biz_1',
      category: 'payout_billing',
      subject: 'Invoice query',
      description: 'Need SAC details for batch #1',
    });
    expect(mockPost).toHaveBeenCalledWith('/vendor/support/tickets', {
      businessId: 'biz_1',
      category: 'payout_billing',
      subject: 'Invoice query',
      description: 'Need SAC details for batch #1',
    });

    await localVendorApi.getInvoices();
    expect(mockGet).toHaveBeenCalledWith('/vendor/invoices');

    await localAdminApi.reinstateVendor('vnd_1', 'Docs verified');
    expect(mockPatch).toHaveBeenCalledWith('/admin/vendors/vnd_1/reinstate', {
      action: 'reinstate',
      reason: 'Docs verified',
    });

    await localAdminApi.reviewService('svc_1', 'approve');
    expect(mockPatch).toHaveBeenCalledWith('/admin/services/svc_1/review', {
      action: 'approve',
    });

    await localAdminApi.reviewPayoutAccountKyc('pa_1', {
      status: 'VERIFIED',
      payoutsEnabled: true,
    });
    expect(mockPatch).toHaveBeenCalledWith('/admin/payouts/accounts/pa_1/kyc', {
      status: 'VERIFIED',
      payoutsEnabled: true,
    });

    await localAdminApi.generatePayoutBatchInvoice('batch_1');
    expect(mockPost).toHaveBeenCalledWith(
      '/admin/payouts/batches/batch_1/invoice',
      {},
    );
  });
});

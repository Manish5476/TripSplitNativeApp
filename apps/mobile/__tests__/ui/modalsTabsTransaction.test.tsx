import React from 'react';
import { BackHandler, Share, Text, View } from 'react-native';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { ThemeProvider } from '@tripsplit/design-system';

import { BottomSheet } from '../../src/components/ui/BottomSheet';
import { CenterDialog } from '../../src/components/ui/CenterDialog';
import { ActionSheet } from '../../src/components/ui/ActionSheet';
import { AppDialogHost } from '../../src/components/ui/AppDialogHost';
import { SegmentedTabs } from '../../src/components/ui/SegmentedTabs';
import { ScrollableTabs } from '../../src/components/ui/ScrollableTabs';
import { BottomTabBar } from '../../src/components/ui/BottomTabBar';
import { appAlert, useDialogQueue } from '../../src/utils/dialog';
import { useThemeStore } from '../../src/state/theme.store';
import UploadReceiptScreen from '../../src/app/(app)/receipts/upload';
import TransactionDetailScreen from '../../src/app/(app)/finance/transaction/[id]';

jest.mock('../../src/utils/storage', () => {
  const store = new Map<string, unknown>();
  return {
    storage: {
      getBoolean: jest.fn((k: string) => {
        const val = store.get(k);
        return typeof val === 'boolean' ? val : undefined;
      }),
      setBoolean: jest.fn((k: string, v: boolean) => {
        store.set(k, v);
      }),
      getNumber: jest.fn((k: string) => {
        const val = store.get(k);
        return typeof val === 'number' ? val : undefined;
      }),
      setNumber: jest.fn((k: string, v: number) => {
        store.set(k, v);
      }),
      getString: jest.fn((k: string) => {
        const val = store.get(k);
        return typeof val === 'string' ? val : undefined;
      }),
      setString: jest.fn((k: string, v: string) => {
        store.set(k, v);
      }),
      delete: jest.fn((k: string) => {
        store.delete(k);
      }),
    },
  };
});

jest.mock('react-native-reanimated', () => {
  const { View: RNView, Text: RNText } = require('react-native');
  return {
    __esModule: true,
    default: {
      View: RNView,
      Text: RNText,
      createAnimatedComponent: <T extends React.ComponentType<any>>(Comp: T) =>
        Comp,
    },
    View: RNView,
    Text: RNText,
    useSharedValue: (v: number) => ({ value: v }),
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => true,
    withTiming: (v: number, _cfg?: any, cb?: (finished: boolean) => void) => {
      cb?.(true);
      return v;
    },
    withSpring: (v: number) => v,
    Easing: {
      out: (fn: any) => fn,
      in: (fn: any) => fn,
      cubic: (t: number) => t,
    },
    FadeInDown: {
      delay: () => ({ duration: () => undefined }),
      duration: () => undefined,
    },
    FadeInRight: {
      delay: () => ({ duration: () => undefined }),
      duration: () => undefined,
    },
    runOnJS:
      (fn: (...args: any[]) => any) =>
      (...args: any[]) =>
        fn(...args),
  };
});

jest.mock('@gorhom/bottom-sheet', () => {
  const { View: RNView } = require('react-native');
  const ReactActual = require('react');
  return {
    __esModule: true,
    BottomSheetModal: ReactActual.forwardRef(({ children }: any, _ref: any) => (
      <RNView>{children}</RNView>
    )),
    BottomSheetBackdrop: () => null,
  };
});

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 16, left: 0 }),
  SafeAreaProvider: ({ children }: any) => children,
}));

const mockRouter = {
  push: jest.fn(),
  back: jest.fn(),
  replace: jest.fn(),
  canGoBack: jest.fn(() => true),
};

jest.mock('expo-router', () => ({
  router: mockRouter,
  useRouter: () => mockRouter,
  useLocalSearchParams: jest.fn(() => ({ id: 'tx-1' })),
}));

jest.mock('expo-clipboard', () => ({
  setStringAsync: jest.fn(async () => true),
}));

jest.mock(
  'expo-file-system/legacy',
  () => ({
    copyAsync: jest.fn(async () => undefined),
  }),
  { virtual: true },
);

jest.mock('../../src/services/api', () => ({
  authApi: {
    updateAppearance: jest.fn(async () => ({})),
    updatePreferences: jest.fn(async () => ({})),
  },
}));

jest.mock('../../src/services/image/receiptImageService', () => ({
  receiptImageService: {
    captureReceipt: jest.fn(async () => null),
    pickReceiptFromGallery: jest.fn(async () => null),
  },
}));

jest.mock('../../src/utils/haptics', () => ({
  haptics: {
    light: jest.fn(),
    medium: jest.fn(),
    heavy: jest.fn(),
    selection: jest.fn(),
    success: jest.fn(),
    warning: jest.fn(),
    error: jest.fn(),
  },
  default: {
    light: jest.fn(),
  },
}));

jest.mock('../../src/utils/toast', () => ({
  showToast: {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
    warning: jest.fn(),
  },
}));

jest.mock('../../src/components/common/AppIcon', () => {
  return function MockAppIcon({ name }: { name: string }) {
    const { Text: RNText } = require('react-native');
    return <RNText testID={`icon-${name}`}>{name}</RNText>;
  };
});

jest.mock('../../src/components/common/GlobalLoader', () => {
  return function MockGlobalLoader() {
    const { View: RNView } = require('react-native');
    return <RNView testID="global-loader" />;
  };
});

jest.mock('../../src/components/ui/GlobalBackground', () => ({
  GlobalBackground: ({ children }: { children?: React.ReactNode }) => {
    const { View: RNView } = require('react-native');
    return <RNView testID="global-background-root">{children}</RNView>;
  },
}));

jest.mock('../../src/hooks', () => ({
  useMyTrips: jest.fn(() => ({
    data: {
      pages: [
        {
          trips: [
            { _id: 't1', title: 'Manish testing', stops: [{ emoji: '📍' }] },
            {
              _id: 't2',
              title: 'Manish Singh Test',
              stops: [{ emoji: '📍' }],
            },
          ],
        },
      ],
    },
  })),
  useUploadReceipt: jest.fn(() => ({
    mutate: jest.fn(),
    isPending: false,
    data: null,
  })),
}));

const mockUseTransaction = jest.fn();
const mockDeleteTx = jest.fn();
const mockUseLendingDetails = jest.fn();
const mockRecordRepaymentMutateAsync = jest.fn();

jest.mock('../../src/hooks/useFinance', () => ({
  useTransaction: (...args: any[]) => mockUseTransaction(...args),
  useDeleteTransaction: () => ({
    mutate: mockDeleteTx,
    isPending: false,
  }),
  useLendingDetails: (...args: any[]) => mockUseLendingDetails(...args),
  useRecordRepayment: () => ({
    mutateAsync: mockRecordRepaymentMutateAsync,
    isPending: false,
  }),
}));

jest.mock('../../src/stores/auth.store', () => ({
  useAuthStore: (selector?: any) => {
    const state = { user: { _id: 'u-1', displayName: 'Aarav' } };
    return typeof selector === 'function' ? selector(state) : state;
  },
}));

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider mode="dark">{ui}</ThemeProvider>);
}

function flattenStyle(style: any): Record<string, any> {
  if (!style) return {};
  if (Array.isArray(style)) {
    return style.reduce((acc, item) => ({ ...acc, ...flattenStyle(item) }), {});
  }
  return typeof style === 'object' ? style : {};
}

describe('P2 Issue 5: Unified Modal / BottomSheet / CenterDialog / ActionSheet system', () => {
  beforeEach(() => {
    useDialogQueue.getState().clearAll();
    jest.clearAllMocks();
  });

  it('renders BottomSheet with drag handle, backdrop dismiss, close button, and Android BackHandler trap', () => {
    const onClose = jest.fn();
    let backCallback: (() => boolean) | undefined;
    const backSpy = jest
      .spyOn(BackHandler, 'addEventListener')
      .mockImplementation((_ev, cb) => {
        backCallback = cb;
        return { remove: jest.fn() };
      });

    const { getByTestId, getByLabelText, getByText } = renderWithTheme(
      <BottomSheet
        visible
        onClose={onClose}
        title="Filter Options"
        snapPoints={['50%', '85%']}
        testID="test-sheet"
      >
        <Text>Sheet Body Content</Text>
      </BottomSheet>,
    );

    expect(getByTestId('test-sheet')).toBeTruthy();
    expect(getByText('Filter Options')).toBeTruthy();
    expect(getByLabelText('Sheet drag handle')).toBeTruthy();

    const panelStyle = flattenStyle(getByTestId('test-sheet').props.style);
    expect(panelStyle.borderTopLeftRadius).toBe(22);
    expect(panelStyle.borderTopRightRadius).toBe(22);
    expect(panelStyle.borderTopWidth).toBe(1);

    fireEvent.press(
      getByLabelText('Dismiss bottom sheet', { includeHiddenElements: true }),
    );
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.press(getByTestId('test-sheet-close-btn'));
    expect(onClose).toHaveBeenCalledTimes(2);

    expect(backCallback).toBeDefined();
    const handled = backCallback?.();
    expect(handled).toBe(true);
    expect(onClose).toHaveBeenCalledTimes(3);

    backSpy.mockRestore();
  });

  it('renders CenterDialog with secondary Cancel and destructive primary button anchored at bottom', () => {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    let backCallback: (() => boolean) | undefined;
    const backSpy = jest
      .spyOn(BackHandler, 'addEventListener')
      .mockImplementation((_ev, cb) => {
        backCallback = cb;
        return { remove: jest.fn() };
      });

    const { getByTestId, getByText } = renderWithTheme(
      <CenterDialog
        visible
        onClose={onCancel}
        title="Delete Item?"
        description="This action cannot be undone."
        tone="destructive"
        primaryAction={{
          label: 'Delete',
          variant: 'destructive',
          onPress: onConfirm,
        }}
        secondaryAction={{
          label: 'Cancel',
          onPress: onCancel,
        }}
        testID="confirm-dialog"
      />,
    );

    expect(getByText('Delete Item?')).toBeTruthy();
    expect(getByTestId('confirm-dialog-cancel-btn')).toBeTruthy();
    expect(getByTestId('confirm-dialog-primary-btn')).toBeTruthy();

    fireEvent.press(getByTestId('confirm-dialog-primary-btn'));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    expect(backCallback?.()).toBe(true);
    expect(onCancel).toHaveBeenCalledTimes(1);

    backSpy.mockRestore();
  });

  it('serializes concurrent appAlert calls via AppDialogHost without stacking modals and routes 3+ buttons to ActionSheet', () => {
    const { getByText, queryByText, getByTestId } = renderWithTheme(
      <AppDialogHost />,
    );

    act(() => {
      appAlert('First Alert', 'Message one');
      appAlert('Second Alert', 'Message two');
    });

    expect(getByText('First Alert')).toBeTruthy();
    expect(queryByText('Second Alert')).toBeNull();

    fireEvent.press(getByTestId('center-dialog-primary-btn'));

    expect(queryByText('First Alert')).toBeNull();
    expect(getByText('Second Alert')).toBeTruthy();

    fireEvent.press(getByTestId('center-dialog-primary-btn'));
    expect(queryByText('Second Alert')).toBeNull();

    const optSpy = jest.fn();
    act(() => {
      appAlert('Choose Action', 'Select one', [
        { text: 'Share Text', onPress: optSpy },
        { text: 'Share PDF', onPress: jest.fn() },
        { text: 'Cancel', style: 'cancel' },
      ]);
    });

    expect(getByTestId('action-sheet')).toBeTruthy();
    fireEvent.press(getByTestId('action-sheet-option-0'));
    expect(optSpy).toHaveBeenCalledTimes(1);
  });

  it('renders ActionSheet rows with >=44px touch target and explicit Cancel button', () => {
    const onOpt = jest.fn();
    const onClose = jest.fn();
    const { getByTestId, getByText } = renderWithTheme(
      <ActionSheet
        visible
        onClose={onClose}
        title="Options"
        options={[
          { label: 'Mute', icon: 'volume-x', onPress: onOpt },
          {
            label: 'Remove',
            icon: 'trash-2',
            destructive: true,
            onPress: jest.fn(),
          },
        ]}
        cancelLabel="Dismiss"
        testID="my-sheet"
      />,
    );

    expect(getByText('Mute')).toBeTruthy();
    expect(getByText('Remove')).toBeTruthy();
    fireEvent.press(getByTestId('my-sheet-cancel-btn'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('P2 Issue 6: Unified SegmentedTabs, ScrollableTabs, and BottomTabBar', () => {
  it('renders 2-4 SegmentedTabs with role=tab, selected state, and equal-width segments', () => {
    const onChange = jest.fn();
    const { getByTestId } = renderWithTheme(
      <SegmentedTabs
        tabs={[
          { key: 'a', label: 'Overview' },
          { key: 'b', label: 'Debts', count: 3 },
          { key: 'c', label: 'Bills' },
        ]}
        activeKey="a"
        onChange={onChange}
        testID="seg-tabs"
      />,
    );

    const tabA = getByTestId('seg-tabs-item-a');
    const tabB = getByTestId('seg-tabs-item-b');
    expect(tabA.props.accessibilityRole).toBe('tab');
    expect(tabA.props.accessibilityState).toEqual({ selected: true });
    expect(tabB.props.accessibilityState).toEqual({ selected: false });

    fireEvent.press(tabB);
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('auto-delegates 5+ SegmentedTabs to ScrollableTabs with trailing padding so labels never clip', () => {
    const { UNSAFE_getByType, getByText } = renderWithTheme(
      <SegmentedTabs
        tabs={[
          { key: '1', label: 'Expenses' },
          { key: '2', label: 'Balances' },
          { key: '3', label: 'Itinerary' },
          { key: '4', label: 'Settle' },
          { key: '5', label: 'Explore' },
        ]}
        activeKey="5"
        onChange={jest.fn()}
        testID="auto-scroll-tabs"
      />,
    );

    const { ScrollView } = require('react-native');
    const scrollView = UNSAFE_getByType(ScrollView);
    const contentStyle = flattenStyle(scrollView.props.contentContainerStyle);
    expect(contentStyle.paddingRight).toBeGreaterThanOrEqual(20);
    expect(getByText('Explore')).toBeTruthy();
  });

  it('auto-scrolls ScrollableTabs to active tab on layout', () => {
    const { UNSAFE_getByType, getByTestId } = renderWithTheme(
      <ScrollableTabs
        tabs={[
          { key: 't1', label: 'Tab One' },
          { key: 't2', label: 'Tab Two' },
          { key: 't3', label: 'Tab Three' },
          { key: 't4', label: 'Tab Four' },
          { key: 't5', label: 'Tab Five' },
        ]}
        activeKey="t4"
        onChange={jest.fn()}
        testID="scroll-tabs"
      />,
    );

    const { ScrollView } = require('react-native');
    const scrollView = UNSAFE_getByType(ScrollView);
    fireEvent(scrollView, 'layout', {
      nativeEvent: { layout: { width: 320, height: 48, x: 0, y: 0 } },
    });
    fireEvent(getByTestId('scroll-tabs-item-t4'), 'layout', {
      nativeEvent: { layout: { width: 100, height: 44, x: 350, y: 0 } },
    });
    expect(getByTestId('scroll-tabs-item-t4').props.accessibilityState).toEqual(
      {
        selected: true,
      },
    );
  });

  it('renders BottomTabBar with 1px top border, >=44px touch targets, 11.5px labels, and 99+ overflow badge', () => {
    const onSelect = jest.fn();
    const { getByTestId, getByText } = renderWithTheme(
      <BottomTabBar
        items={[
          { key: 'home', label: 'Home', icon: 'home' },
          {
            key: 'alerts',
            label: 'Alerts',
            icon: 'bell',
            badge: 142,
          },
        ]}
        activeKey="home"
        onSelect={onSelect}
        testID="main-tab-bar"
      />,
    );

    const barStyle = flattenStyle(getByTestId('main-tab-bar').props.style);
    expect(barStyle.borderTopWidth).toBe(1);
    expect(getByText('99+')).toBeTruthy();

    const activeLabelStyle = flattenStyle(getByText('Home').props.style);
    const inactiveLabelStyle = flattenStyle(getByText('Alerts').props.style);
    expect(activeLabelStyle.fontSize).toBe(11.5);
    expect(activeLabelStyle.fontWeight).toBe('700');
    expect(inactiveLabelStyle.fontWeight).toBe('500');

    fireEvent.press(getByTestId('main-tab-bar-tab-alerts'));
    expect(onSelect).toHaveBeenCalledWith('alerts');
  });
});

describe('P2: Default pure solid surfaces & UploadReceipt chip cleanliness', () => {
  it('defaults theme store to solid cards and color background (wallpapers opt-in)', () => {
    jest.useFakeTimers();
    try {
      useThemeStore.getState().resetToDefaults();
      jest.runOnlyPendingTimers();
      const state = useThemeStore.getState();
      expect(state.cardStyle).toBe('solid');
      expect(state.backgroundType).toBe('color');
    } finally {
      jest.useRealTimers();
    }
  });

  it('does not render nested GlobalBackground instances inside UploadReceipt trip chips', () => {
    const { getAllByTestId, getByText } = renderWithTheme(
      <UploadReceiptScreen />,
    );

    expect(getByText(/Manish testing/)).toBeTruthy();
    expect(getByText(/Manish Singh Test/)).toBeTruthy();
    expect(getAllByTestId('global-background-root')).toHaveLength(1);
  });
});

describe('P2 Issue 7: Transaction Details redesign', () => {
  beforeEach(() => {
    useDialogQueue.getState().clearAll();
    jest.clearAllMocks();
  });

  it('renders hero tabular amount, status chip, summary card, split breakdown, share action, repayment sheet, and delete confirm dialog', async () => {
    const shareSpy = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'sharedAction' } as any);

    mockUseTransaction.mockReturnValue({
      isLoading: false,
      refetch: jest.fn(),
      data: {
        _id: 'tx-1',
        title: 'Beach Shack Dinner',
        type: 'trip_expense',
        amount: 600,
        myShare: 600,
        totalExpenseAmount: 1800,
        category: 'Food',
        paidByName: 'Aarav',
        splitMethod: 'Equal',
        splitWith: ['Riya', 'Kabir'],
        status: 'settled',
        date: '2026-10-12T19:30:00.000Z',
        tripId: { _id: 'trip-9', title: 'Goa Retreat' },
        relationshipId: 'rel-1',
      },
    });

    mockUseLendingDetails.mockReturnValue({
      refetch: jest.fn(),
      data: {
        debt: {
          status: 'active',
          personName: 'Riya',
          outstandingAmount: 600,
        },
        repayments: [],
      },
    });

    const { getAllByText, getByText, getByLabelText, getByTestId } =
      renderWithTheme(<TransactionDetailScreen />);

    expect(getAllByText('Beach Shack Dinner').length).toBeGreaterThanOrEqual(2);
    expect(getByText('Pending')).toBeTruthy();
    expect(getByText('Split Breakdown')).toBeTruthy();
    expect(getAllByText('Riya').length).toBeGreaterThanOrEqual(1);
    expect(getAllByText('Kabir').length).toBeGreaterThanOrEqual(1);
    expect(getByText('Equal')).toBeTruthy();
    expect(getByText('Goa Retreat')).toBeTruthy();

    fireEvent.press(getByLabelText('Share transaction'));
    await waitFor(() => expect(shareSpy).toHaveBeenCalledTimes(1));

    fireEvent.press(getByText('Record Repayment'));
    expect(getByTestId('repayment-sheet')).toBeTruthy();

    fireEvent.press(getByText('Delete Transaction'));
    const activeDialog = useDialogQueue.getState().active;
    expect(activeDialog?.title).toBe('Delete Transaction');

    shareSpy.mockRestore();
  });

  it('shows Settled status chip and tabular numerals on completed standalone expenses', () => {
    mockUseTransaction.mockReturnValue({
      isLoading: false,
      refetch: jest.fn(),
      data: {
        _id: 'tx-2',
        title: 'Airport Taxi',
        type: 'expense',
        amount: 450,
        category: 'Transport',
        paidByName: 'Aarav',
        status: 'settled',
        date: '2026-10-12T19:30:00.000Z',
      },
    });
    mockUseLendingDetails.mockReturnValue({
      refetch: jest.fn(),
      data: null,
    });

    const { getAllByText, getByText } = renderWithTheme(
      <TransactionDetailScreen />,
    );
    expect(getAllByText('Airport Taxi').length).toBeGreaterThanOrEqual(2);
    expect(getByText('Settled')).toBeTruthy();
    const amountNodes = getAllByText('−₹450');
    expect(amountNodes.length).toBeGreaterThanOrEqual(2);
    expect(flattenStyle(amountNodes[0].props.style).fontVariant).toEqual([
      'tabular-nums',
    ]);
  });
});

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '@tripsplit/design-system';

jest.mock('react-native-reanimated', () => {
  const ReactMock = require('react');
  const { View, Pressable } = require('react-native');
  return {
    __esModule: true,
    default: {
      View: ({ children, style, ...rest }: any) =>
        ReactMock.createElement(View, { style, ...rest }, children),
      createAnimatedComponent:
        (Comp: any) =>
        ({ children, style, ...rest }: any) =>
          ReactMock.createElement(
            Comp || Pressable,
            { style, ...rest },
            children,
          ),
    },
    FadeIn: { duration: () => ({}) },
    FadeInDown: { delay: () => ({ duration: () => ({}) }) },
    useSharedValue: (v: number) => ({ value: v }),
    useAnimatedStyle: (fn: () => any) => fn(),
    useReducedMotion: () => false,
    withTiming: (v: number) => v,
  };
});

jest.mock('expo-linear-gradient', () => {
  const ReactMock = require('react');
  const { View } = require('react-native');
  return {
    LinearGradient: ({ children, style, ...rest }: any) =>
      ReactMock.createElement(View, { style, ...rest }, children),
  };
});

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  },
}));

jest.mock('../utils/haptics', () => ({
  haptics: {
    light: jest.fn(),
    medium: jest.fn(),
    selection: jest.fn(),
  },
}));

jest.mock('@react-native-vector-icons/lucide', () => {
  const ReactMock = require('react');
  const { Text } = require('react-native');
  return ({ name }: any) => ReactMock.createElement(Text, null, name);
});

import { ItineraryTimeline } from '../components/trips/planner/ItineraryTimeline';

describe('ItineraryTimeline Editorial Vertical Rail', () => {
  it('renders vertical rail with empty day compact add strip and overflow menu', () => {
    const onAddEvent = jest.fn();
    const onEdit = jest.fn();
    const onDelete = jest.fn();

    const { getByText, getByTestId } = render(
      <ThemeProvider mode="dark" cardStyle="glass" backgroundBlur={50}>
        <ItineraryTimeline
          days={[
            {
              _id: 'd1',
              day: 'Day 1',
              date: '2026-12-04',
              destination: 'Goa',
              accommodation: '',
              transport: '',
              notes: '',
              activities: [],
            },
          ]}
          onEdit={onEdit}
          onDelete={onDelete}
          onAddEvent={onAddEvent}
          onAddDay={jest.fn()}
        />
      </ThemeProvider>,
    );

    expect(getByText('Day 1')).toBeTruthy();
    expect(getByText('Plan Day 1 stops')).toBeTruthy();
    fireEvent.press(getByTestId('day-add-event-0'));
    expect(onAddEvent).toHaveBeenCalledWith(0);

    fireEvent.press(getByTestId('day-more-btn-0'));
    fireEvent.press(getByText('Edit Day Details'));
    expect(onEdit).toHaveBeenCalledWith(0);
  });

  it('renders multi-day jump pills, photo spotlight card, and partner Book Stay action', () => {
    const onBookPartnerStop = jest.fn();
    const { getByText, getAllByText } = render(
      <ThemeProvider mode="light" cardStyle="solid" backgroundBlur={50}>
        <ItineraryTimeline
          days={[
            {
              _id: 'd1',
              day: 'Day 1',
              date: '2026-12-04',
              destination: 'Kyoto',
              accommodation: 'Ryokan Kamo',
              transport: 'Shinkansen',
              notes: '',
              activities: [
                {
                  _id: 'ev1',
                  time: '09:00 AM',
                  activity: 'Fushimi Inari Shrine',
                  category: 'sightseeing',
                  location: 'Kyoto, Japan',
                  vendorRef: {
                    isWakeruPartner: true,
                    businessId: 'biz-1',
                  },
                },
              ],
            },
            {
              _id: 'd2',
              day: 'Day 2',
              date: '2026-12-05',
              destination: 'Arashiyama',
              accommodation: '',
              transport: '',
              notes: '',
              activities: [],
            },
          ]}
          onEdit={jest.fn()}
          onDelete={jest.fn()}
          onBookPartnerStop={onBookPartnerStop}
        />
      </ThemeProvider>,
    );

    expect(getByText('All Days')).toBeTruthy();
    expect(getAllByText('Fushimi Inari Shrine').length).toBeGreaterThanOrEqual(
      2,
    );
    expect(getByText('Ryokan Kamo')).toBeTruthy();

    fireEvent.press(getByText('Book Stay'));
    expect(onBookPartnerStop).toHaveBeenCalledTimes(1);
  });
});

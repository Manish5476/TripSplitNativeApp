import notifee, {
  AndroidImportance,
  AndroidVisibility,
  EventType,
} from '@notifee/react-native';
import { Platform } from 'react-native';

const CHANNEL_ID = 'tripsplit_bookings';
const CHANNEL_NAME = 'TripSplit Bookings & Alerts';

let isChannelCreated = false;

async function ensureChannel() {
  if (Platform.OS !== 'android' || isChannelCreated) return;
  try {
    await notifee.createChannel({
      id: CHANNEL_ID,
      name: CHANNEL_NAME,
      importance: AndroidImportance.HIGH,
      visibility: AndroidVisibility.PUBLIC,
      vibration: true,
      sound: 'default',
    });
    isChannelCreated = true;
  } catch (err) {
    console.warn('[NotificationService] Channel creation failed:', err);
  }
}

export const localNotificationService = {
  /**
   * Request push / notification permissions on Android 13+ & iOS
   */
  async requestPermission(): Promise<boolean> {
    try {
      const settings = await notifee.requestPermission();
      return (
        settings.authorizationStatus >= 1 // AUTHORIZED or PROVISIONAL
      );
    } catch {
      return false;
    }
  },

  /**
   * Trigger an instant, rich system push notification with sound & vibration
   */
  async notifyBookingEvent({
    title,
    body,
    bookingId,
    bookingReference,
    businessName,
    status,
  }: {
    title: string;
    body: string;
    bookingId?: string;
    bookingReference?: string;
    businessName?: string;
    status?: string;
  }) {
    try {
      await ensureChannel();

      await notifee.displayNotification({
        title,
        body,
        data: {
          bookingId: bookingId || '',
          bookingReference: bookingReference || '',
          businessName: businessName || '',
          status: status || '',
          actionUrl: bookingId
            ? `/(app)/bookings/${bookingId}`
            : '/(app)/bookings',
        },
        android: {
          channelId: CHANNEL_ID,
          importance: AndroidImportance.HIGH,
          visibility: AndroidVisibility.PUBLIC,
          smallIcon: 'ic_launcher',
          color: '#10B981',
          pressAction: {
            id: 'default',
          },
        },
      });
    } catch (err) {
      console.warn(
        '[NotificationService] Failed to display notification:',
        err,
      );
    }
  },

  /**
   * Notification for new booking inquiry submitted
   */
  async notifyBookingCreated(
    businessNameOrOpts:
      | string
      | {
          businessName?: string;
          reference?: string;
          id?: string;
          totalAmountMinor?: number;
        },
    bookingRef?: string,
    bookingId?: string,
  ) {
    const bizName =
      typeof businessNameOrOpts === 'object'
        ? businessNameOrOpts.businessName || 'Sanctuary'
        : businessNameOrOpts;
    const ref =
      typeof businessNameOrOpts === 'object'
        ? businessNameOrOpts.reference || 'BK-NEW'
        : bookingRef || 'BK-NEW';
    const id =
      typeof businessNameOrOpts === 'object'
        ? businessNameOrOpts.id
        : bookingId;

    return this.notifyBookingEvent({
      title: '🛎️ New Booking Request Submitted!',
      body: `Your reservation request for ${bizName} (#${ref}) is awaiting host confirmation.`,
      bookingId: id,
      bookingReference: ref,
      businessName: bizName,
      status: 'PENDING',
    });
  },

  /**
   * Notification for booking confirmed/approved by vendor
   */
  async notifyBookingApproved(
    businessNameOrOpts:
      | string
      | {
          businessName?: string;
          reference?: string;
          id?: string;
          totalAmountMinor?: number;
        },
    bookingRef?: string,
    bookingId?: string,
  ) {
    const bizName =
      typeof businessNameOrOpts === 'object'
        ? businessNameOrOpts.businessName || 'Sanctuary'
        : businessNameOrOpts;
    const ref =
      typeof businessNameOrOpts === 'object'
        ? businessNameOrOpts.reference || 'BK-CONFIRMED'
        : bookingRef || 'BK-CONFIRMED';
    const id =
      typeof businessNameOrOpts === 'object'
        ? businessNameOrOpts.id
        : bookingId;

    return this.notifyBookingEvent({
      title: '🎉 Booking Confirmed by Host!',
      body: `Great news! Your reservation at ${bizName} (#${ref}) has been approved and locked.`,
      bookingId: id,
      bookingReference: ref,
      businessName: bizName,
      status: 'CONFIRMED',
    });
  },

  /**
   * Notification for booking declined
   */
  async notifyBookingDeclined(
    businessNameOrOpts:
      | string
      | {
          businessName?: string;
          reference?: string;
          id?: string;
          reason?: string;
        },
    bookingRef?: string,
    bookingId?: string,
    reason?: string,
  ) {
    const bizName =
      typeof businessNameOrOpts === 'object'
        ? businessNameOrOpts.businessName || 'Sanctuary'
        : businessNameOrOpts;
    const ref =
      typeof businessNameOrOpts === 'object'
        ? businessNameOrOpts.reference || 'BK-DECLINED'
        : bookingRef || 'BK-DECLINED';
    const id =
      typeof businessNameOrOpts === 'object'
        ? businessNameOrOpts.id
        : bookingId;
    const declineReason =
      typeof businessNameOrOpts === 'object'
        ? businessNameOrOpts.reason || reason
        : reason;

    return this.notifyBookingEvent({
      title: 'Booking Request Update',
      body: declineReason
        ? `Reservation for ${bizName} (#${ref}) declined: "${declineReason}"`
        : `The reservation request for ${bizName} (#${ref}) could not be accepted.`,
      bookingId: id,
      bookingReference: ref,
      businessName: bizName,
      status: 'DECLINED',
    });
  },

  async notifyBookingCancelled(
    businessName: string,
    bookingRef?: string,
    bookingId?: string,
    reason?: string,
  ) {
    const ref = bookingRef || 'BK-CANCELLED';
    return this.notifyBookingEvent({
      title: 'Booking Cancelled',
      body: reason
        ? `${businessName} (#${ref}) was cancelled: "${reason}"`
        : `${businessName} (#${ref}) has been cancelled.`,
      bookingId,
      bookingReference: ref,
      businessName,
      status: 'CANCELLED',
    });
  },

  async notifyBookingExpired(
    businessName: string,
    bookingRef?: string,
    bookingId?: string,
  ) {
    const ref = bookingRef || 'BK-EXPIRED';
    return this.notifyBookingEvent({
      title: 'Booking Request Expired',
      body: `The request for ${businessName} (#${ref}) expired because the host did not respond in time.`,
      bookingId,
      bookingReference: ref,
      businessName,
      status: 'EXPIRED',
    });
  },

  async notifyBookingCompleted(
    businessName: string,
    bookingRef?: string,
    bookingId?: string,
  ) {
    const ref = bookingRef || 'BK-DONE';
    return this.notifyBookingEvent({
      title: 'Stay Completed — Share a Review',
      body: `Your reservation at ${businessName} (#${ref}) is marked completed.`,
      bookingId,
      bookingReference: ref,
      businessName,
      status: 'COMPLETED',
    });
  },
};

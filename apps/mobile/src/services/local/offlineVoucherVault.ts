import { MMKVStorage } from '../../core/storage/MMKVStorage';
import type {
  BookingRequest,
  FulfillmentPayload,
  Reservation,
} from '../../types/local.types';

export interface CachedReservation extends Reservation {
  _isOfflineCached?: boolean;
  _cachedAt?: string;
  fulfillmentPayload?: FulfillmentPayload | null;
  businessCategory?: string;
  guestCount?: number;
  unitsCount?: number;
  travelerHash?: string;
  checkInDate?: string;
  checkOutDate?: string;
}

export interface CachedBookingRequest extends BookingRequest {
  _isOfflineCached?: boolean;
  _cachedAt?: string;
}

const VAULT_KEYS = {
  VOUCHER_PREFIX: 'voucher_vault_res_',
  REF_MAP_PREFIX: 'voucher_vault_ref_',
  BOOKINGS_LIST: 'voucher_vault_traveler_bookings',
  BOOKING_DETAIL_PREFIX: 'voucher_vault_booking_detail_',
  SAVED_IDS_INDEX: 'voucher_vault_saved_ids',
};

class OfflineVoucherVault {
  /**
   * Returns list of all reservation IDs currently saved in the offline vault.
   */
  public getSavedReservationIds(): string[] {
    try {
      const ids = MMKVStorage.getObject<string[]>(VAULT_KEYS.SAVED_IDS_INDEX);
      return Array.isArray(ids) ? ids : [];
    } catch {
      return [];
    }
  }

  /**
   * Checks whether a specific reservation or voucher is safely stored offline.
   */
  public isVoucherSaved(idOrRef?: string): boolean {
    if (!idOrRef) return false;
    const direct = MMKVStorage.getObject<Reservation>(
      `${VAULT_KEYS.VOUCHER_PREFIX}${idOrRef}`,
    );
    if (direct) return true;

    const mappedId = MMKVStorage.getString(
      `${VAULT_KEYS.REF_MAP_PREFIX}${idOrRef.toUpperCase()}`,
    );
    return Boolean(mappedId);
  }

  /**
   * Persists a confirmed reservation / check-in voucher to the device's encrypted MMKV storage.
   */
  public saveVoucher(reservation: CachedReservation): void {
    if (!reservation || !reservation.id) return;

    try {
      const cachedData: CachedReservation = {
        ...reservation,
        _isOfflineCached: true,
        _cachedAt: new Date().toISOString(),
      };

      // 1. Save by primary reservation ID
      MMKVStorage.setObject(
        `${VAULT_KEYS.VOUCHER_PREFIX}${reservation.id}`,
        cachedData,
      );

      // 2. Map bookingReference to reservation ID for quick resolution
      if (reservation.bookingReference) {
        const refUpper = reservation.bookingReference.trim().toUpperCase();
        MMKVStorage.setItem(
          `${VAULT_KEYS.REF_MAP_PREFIX}${refUpper}`,
          reservation.id,
        );
      }

      // 3. Map bookingRequestId to reservation ID if present
      if (reservation.bookingRequestId) {
        MMKVStorage.setItem(
          `${VAULT_KEYS.REF_MAP_PREFIX}${reservation.bookingRequestId}`,
          reservation.id,
        );
      }

      // 4. Update the saved IDs index
      const savedIds = this.getSavedReservationIds();
      if (!savedIds.includes(reservation.id)) {
        savedIds.push(reservation.id);
        MMKVStorage.setObject(VAULT_KEYS.SAVED_IDS_INDEX, savedIds);
      }
    } catch (err) {
      console.warn(
        '[OfflineVoucherVault] Failed to save voucher offline:',
        err,
      );
    }
  }

  /**
   * Retrieves a reservation voucher from the offline vault by ID, booking reference, or request ID.
   */
  public getVoucher(idOrRef?: string): CachedReservation | null {
    if (!idOrRef) return null;

    try {
      // Direct lookup by ID
      const direct = MMKVStorage.getObject<CachedReservation>(
        `${VAULT_KEYS.VOUCHER_PREFIX}${idOrRef}`,
      );
      if (direct) return { ...direct, _isOfflineCached: true };

      // Lookup via reference mapping
      const mappedId = MMKVStorage.getString(
        `${VAULT_KEYS.REF_MAP_PREFIX}${idOrRef.trim().toUpperCase()}`,
      );
      if (mappedId) {
        const mappedVoucher = MMKVStorage.getObject<CachedReservation>(
          `${VAULT_KEYS.VOUCHER_PREFIX}${mappedId}`,
        );
        if (mappedVoucher) return { ...mappedVoucher, _isOfflineCached: true };
      }

      // Fallback search across all saved vouchers
      const allSaved = this.getAllVouchers();
      const match = allSaved.find(
        v =>
          v.id === idOrRef ||
          (v as any)._id === idOrRef ||
          v.bookingReference?.toUpperCase() === idOrRef.toUpperCase() ||
          v.bookingRequestId === idOrRef,
      );
      return match ? { ...match, _isOfflineCached: true } : null;
    } catch (err) {
      console.warn('[OfflineVoucherVault] Failed to get voucher offline:', err);
      return null;
    }
  }

  /**
   * Returns all vouchers currently saved offline in chronological order.
   */
  public getAllVouchers(): CachedReservation[] {
    const ids = this.getSavedReservationIds();
    const list: CachedReservation[] = [];

    for (const id of ids) {
      const v = MMKVStorage.getObject<CachedReservation>(
        `${VAULT_KEYS.VOUCHER_PREFIX}${id}`,
      );
      if (v) {
        list.push({ ...v, _isOfflineCached: true });
      }
    }

    return list.sort((a, b) => {
      const dateA = new Date(a.bookingDate || a.createdAt).getTime();
      const dateB = new Date(b.bookingDate || b.createdAt).getTime();
      return dateB - dateA;
    });
  }

  /**
   * Caches the user's booking requests list. If any request contains an accepted reservation
   * or fulfillmentPayload (vaultPin / rideStartOtp / WK reference), automatically caches it offline.
   */
  public saveBookings(bookings: BookingRequest[]): void {
    if (!Array.isArray(bookings)) return;

    try {
      MMKVStorage.setObject(VAULT_KEYS.BOOKINGS_LIST, bookings);

      for (const booking of bookings) {
        const cachedRes = booking.reservation as CachedReservation | undefined;
        const fulfillmentPayload =
          booking.fulfillmentPayload ?? cachedRes?.fulfillmentPayload;

        if (cachedRes) {
          this.saveVoucher(
            fulfillmentPayload && !cachedRes.fulfillmentPayload
              ? { ...cachedRes, fulfillmentPayload }
              : cachedRes,
          );
        } else if (
          booking.id &&
          (fulfillmentPayload || booking.bookingReference)
        ) {
          const status = String(booking.status || '').toUpperCase();
          if (
            status === 'CONFIRMED' ||
            status === 'COMPLETED' ||
            status === 'ACCEPTED' ||
            fulfillmentPayload
          ) {
            this.saveVoucher({
              id: booking.id,
              bookingRequestId: booking.id,
              bookingReference:
                booking.bookingReference ||
                `WK-${booking.id.slice(-6).toUpperCase()}`,
              businessId: booking.businessId,
              businessName: booking.businessName,
              businessCategory: booking.businessCategory,
              serviceName: booking.serviceName,
              bookingDate: booking.bookingDate,
              checkInDate: booking.checkInDate,
              checkOutDate: booking.checkOutDate,
              startAt: booking.startAt,
              endAt: booking.endAt,
              guestCount: booking.guestCount,
              unitsCount: booking.unitsCount,
              travelerHash: booking.travelerHash,
              status:
                status === 'COMPLETED'
                  ? 'COMPLETED'
                  : status === 'CANCELLED'
                    ? 'CANCELLED'
                    : 'CONFIRMED',
              vendorConfirmedAt: booking.confirmedAt || booking.createdAt,
              priceSnapshotMinor: booking.priceSnapshotMinor,
              currency: booking.currency,
              fulfillmentPayload: fulfillmentPayload ?? undefined,
              createdAt: booking.createdAt,
            });
          }
        }

        if (booking.id) {
          const enriched: CachedBookingRequest = {
            ...booking,
            fulfillmentPayload: fulfillmentPayload ?? undefined,
          };
          MMKVStorage.setObject(
            `${VAULT_KEYS.BOOKING_DETAIL_PREFIX}${booking.id}`,
            enriched,
          );
          if (cachedRes?.id) {
            MMKVStorage.setObject(
              `${VAULT_KEYS.BOOKING_DETAIL_PREFIX}${cachedRes.id}`,
              enriched,
            );
          }
        }
      }
    } catch (err) {
      console.warn('[OfflineVoucherVault] Failed to save bookings list:', err);
    }
  }

  /**
   * Retrieves offline cached booking requests.
   */
  public getBookings(): BookingRequest[] {
    try {
      const list = MMKVStorage.getObject<BookingRequest[]>(
        VAULT_KEYS.BOOKINGS_LIST,
      );
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  /**
   * Retrieves offline cached booking request detail by ID, reservation ID, or booking reference,
   * hydrating fulfillmentPayload (vaultPin, rideStartOtp, QR ref) from the voucher vault.
   */
  public getBookingDetail(id?: string): CachedBookingRequest | null {
    if (!id) return null;
    try {
      const cachedVoucher = this.getVoucher(id);
      const direct = MMKVStorage.getObject<CachedBookingRequest>(
        `${VAULT_KEYS.BOOKING_DETAIL_PREFIX}${id}`,
      );
      const base =
        direct ||
        this.getBookings().find(
          b =>
            b.id === id ||
            b.reservation?.id === id ||
            b.bookingReference?.toUpperCase() === id.toUpperCase(),
        ) ||
        null;

      if (!base && !cachedVoucher) return null;

      if (!base && cachedVoucher) {
        return {
          id: cachedVoucher.bookingRequestId || cachedVoucher.id,
          bookingReference: cachedVoucher.bookingReference || cachedVoucher.id,
          businessId: cachedVoucher.businessId,
          businessName: cachedVoucher.businessName,
          businessCategory: cachedVoucher.businessCategory,
          serviceId: cachedVoucher.service?.id,
          serviceName: cachedVoucher.serviceName,
          bookingDate: cachedVoucher.bookingDate,
          checkInDate: cachedVoucher.checkInDate,
          checkOutDate: cachedVoucher.checkOutDate,
          startAt: cachedVoucher.startAt,
          endAt: cachedVoucher.endAt,
          guestCount: cachedVoucher.guestCount,
          unitsCount: cachedVoucher.unitsCount,
          travelerHash: cachedVoucher.travelerHash || '',
          status: cachedVoucher.status,
          currency: cachedVoucher.currency || 'INR',
          priceSnapshotMinor: cachedVoucher.priceSnapshotMinor || 0,
          reservation: cachedVoucher,
          fulfillmentPayload: cachedVoucher.fulfillmentPayload ?? undefined,
          createdAt: cachedVoucher.createdAt,
          _isOfflineCached: true,
          _cachedAt: cachedVoucher._cachedAt,
        };
      }

      if (!base) return null;

      const fulfillmentPayload =
        base.fulfillmentPayload ??
        (base.reservation as CachedReservation | undefined)
          ?.fulfillmentPayload ??
        cachedVoucher?.fulfillmentPayload;

      return {
        ...base,
        reservation: base.reservation ?? cachedVoucher ?? undefined,
        fulfillmentPayload: fulfillmentPayload ?? undefined,
        _isOfflineCached: true,
        _cachedAt: cachedVoucher?._cachedAt ?? new Date().toISOString(),
      };
    } catch {
      return null;
    }
  }

  /**
   * Deletes a reservation from offline storage.
   */
  public removeVoucher(id: string): void {
    try {
      const v = MMKVStorage.getObject<Reservation>(
        `${VAULT_KEYS.VOUCHER_PREFIX}${id}`,
      );
      if (v?.bookingReference) {
        MMKVStorage.deleteItem(
          `${VAULT_KEYS.REF_MAP_PREFIX}${v.bookingReference.trim().toUpperCase()}`,
        );
      }
      MMKVStorage.deleteItem(`${VAULT_KEYS.VOUCHER_PREFIX}${id}`);

      const savedIds = this.getSavedReservationIds().filter(i => i !== id);
      MMKVStorage.setObject(VAULT_KEYS.SAVED_IDS_INDEX, savedIds);
    } catch (err) {
      console.warn('[OfflineVoucherVault] Failed to remove voucher:', err);
    }
  }
}

export const offlineVoucherVault = new OfflineVoucherVault();

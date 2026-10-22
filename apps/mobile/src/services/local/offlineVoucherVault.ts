import { MMKVStorage } from '../../core/storage/MMKVStorage';
import { BookingRequest, Reservation } from '../../types/local.types';

export interface CachedReservation extends Reservation {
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
  public saveVoucher(reservation: Reservation): void {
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
   * Caches the user's booking requests list. If any request contains an accepted reservation,
   * automatically caches that reservation voucher into the vault as well.
   */
  public saveBookings(bookings: BookingRequest[]): void {
    if (!Array.isArray(bookings)) return;

    try {
      MMKVStorage.setObject(VAULT_KEYS.BOOKINGS_LIST, bookings);

      // Automatically populate reservation vault for any confirmed reservations
      for (const booking of bookings) {
        if (booking.reservation) {
          this.saveVoucher(booking.reservation);
        }
        if (booking.id) {
          MMKVStorage.setObject(
            `${VAULT_KEYS.BOOKING_DETAIL_PREFIX}${booking.id}`,
            booking,
          );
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
   * Retrieves offline cached booking request detail by ID.
   */
  public getBookingDetail(id?: string): BookingRequest | null {
    if (!id) return null;
    try {
      const direct = MMKVStorage.getObject<BookingRequest>(
        `${VAULT_KEYS.BOOKING_DETAIL_PREFIX}${id}`,
      );
      if (direct) return direct;

      // Fallback search in bookings list
      const bookings = this.getBookings();
      return bookings.find(b => b.id === id || (b as any)._id === id) || null;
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

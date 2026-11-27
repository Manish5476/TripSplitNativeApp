import {
  getUserRoles,
  getUserActiveMode,
  isAdminUser,
} from '../../src/utils/roleHelpers';
import { normalizeApiError } from '../../src/utils/error';

describe('Role separation & active mode helpers', () => {
  it('defaults anonymous or legacy customer users to customer role and customer mode', () => {
    expect(getUserRoles(null)).toEqual(['customer']);
    expect(getUserRoles({ role: 'user' })).toEqual(['customer']);
    expect(getUserActiveMode({ role: 'user', activeMode: 'vendor' })).toBe(
      'customer',
    );
    expect(isAdminUser({ role: 'user' })).toBe(false);
  });

  it('preserves admin + vendor + customer roles for dual-role owners', () => {
    const user = {
      role: 'admin' as const,
      roles: ['customer', 'vendor', 'admin'] as (
        'customer' | 'vendor' | 'admin'
      )[],
      activeMode: 'vendor' as const,
    };
    const roles = getUserRoles(user);
    expect(roles).toContain('customer');
    expect(roles).toContain('vendor');
    expect(roles).toContain('admin');
    expect(getUserActiveMode(user)).toBe('vendor');
    expect(isAdminUser(user)).toBe(true);
  });

  it('normalizes legacy business role to vendor', () => {
    const user = { role: 'business' as const, activeMode: 'vendor' as const };
    expect(getUserRoles(user)).toEqual(['customer', 'vendor']);
    expect(getUserActiveMode(user)).toBe('vendor');
    expect(isAdminUser(user)).toBe(false);
  });
});

describe('Self-booking and role error normalization', () => {
  it('maps SELF_BOOKING_NOT_ALLOWED Axios error cleanly and preserves backend message when provided', () => {
    const errWithDefaultMsg = {
      message: 'Request failed with status code 403',
      response: {
        status: 403,
        data: {
          code: 'SELF_BOOKING_NOT_ALLOWED',
        },
      },
    };
    const normalizedDefault = normalizeApiError(errWithDefaultMsg);
    expect(normalizedDefault.code).toBe('SELF_BOOKING_NOT_ALLOWED');
    expect(normalizedDefault.status).toBe(403);
    expect(normalizedDefault.message).toBe(
      'You cannot book or manage a booking request on your own listing.',
    );

    const errWithCustomMsg = {
      response: {
        status: 403,
        data: {
          code: 'SELF_BOOKING_NOT_ALLOWED',
          message: 'Backend custom detail',
        },
      },
    };
    const normalizedCustom = normalizeApiError(errWithCustomMsg);
    expect(normalizedCustom.code).toBe('SELF_BOOKING_NOT_ALLOWED');
    expect(normalizedCustom.message).toBe('Backend custom detail');
  });

  it('maps REVIEW_SELF_SUBMISSION_FORBIDDEN and VENDOR_ROLE_REQUIRED cleanly', () => {
    const reviewErr = normalizeApiError({
      response: {
        status: 403,
        data: { code: 'REVIEW_SELF_SUBMISSION_FORBIDDEN' },
      },
    });
    expect(reviewErr.code).toBe('REVIEW_SELF_SUBMISSION_FORBIDDEN');
    expect(reviewErr.message).toBe(
      'You cannot submit a review for your own listing.',
    );

    const modeErr = normalizeApiError({
      response: { status: 403, data: { code: 'VENDOR_ROLE_REQUIRED' } },
    });
    expect(modeErr.code).toBe('VENDOR_ROLE_REQUIRED');
    expect(modeErr.message).toBe(
      'Activate Vendor Mode first before switching into Vendor view.',
    );
  });
});

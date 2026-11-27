jest.mock('../../src/config', () => ({
  __esModule: true,
  default: {
    API_URL: 'https://wakeru.onrender.com/api/v1',
  },
}));

import { appLogger } from '../../src/services/logger/appLogger';

describe('appLogger ring buffer & sanitization', () => {
  beforeEach(() => {
    appLogger.clear();
  });

  it('stores entries in newest-first order and redacts secret metadata', () => {
    appLogger.info('AUTH', 'Switched active mode', {
      token: 'secret-jwt',
      activeMode: 'vendor',
    });
    appLogger.error('BOOKING', 'Self booking rejected', {
      password: '123',
      code: 'SELF_BOOKING_NOT_ALLOWED',
    });

    const logs = appLogger.getLogs();
    expect(logs).toHaveLength(2);
    expect(logs[0].level).toBe('error');
    expect(logs[0].category).toBe('BOOKING');
    expect(logs[0].metadata?.password).toBe('[REDACTED]');
    expect(logs[0].metadata?.code).toBe('SELF_BOOKING_NOT_ALLOWED');
    expect(logs[1].metadata?.token).toBe('[REDACTED]');
    expect(logs[1].metadata?.activeMode).toBe('vendor');
  });

  it('notifies subscribers on clear and new entries', () => {
    const snapshots: number[] = [];
    const unsub = appLogger.subscribe(items => snapshots.push(items.length));
    appLogger.warn('VENDOR', 'Declined booking');
    appLogger.clear();
    unsub();

    expect(snapshots).toEqual([0, 1, 0]);
  });
});

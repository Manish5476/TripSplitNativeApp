import {
  MODE_FLIP_DURATION_MS,
  MODE_FLIP_HALF_MS,
  getUserRoles,
  resolveModeHomeRoute,
  resolveStartupActiveMode,
} from '../../src/utils/roleHelpers';
import {
  buildBusinessTheme,
  darkTheme,
  lightTheme,
  pureDarkColors,
  pureLightColors,
  themePresets,
} from '@tripsplit/design-system';

const mockStore = new Map<string, string>();
jest.mock('../../src/core/storage', () => ({
  storage: {
    getString: jest.fn((key: string) => mockStore.get(key)),
    setString: jest.fn((key: string, val: string) => {
      mockStore.set(key, val);
    }),
    delete: jest.fn((key: string) => {
      mockStore.delete(key);
    }),
  },
}));

import {
  LAST_ACTIVE_MODE_KEY,
  clearPersistedActiveMode,
  readPersistedActiveMode,
  writePersistedActiveMode,
} from '../../src/utils/modePersistence';

describe('Phase 2 ModeSwitch persistence & startup routing', () => {
  beforeEach(() => {
    mockStore.clear();
  });

  it('prevents non-vendors from booting into Business mode even with stale storage', () => {
    expect(
      resolveStartupActiveMode({ role: 'user', roles: ['customer'] }, 'vendor'),
    ).toBe('customer');
    expect(getUserRoles({ role: 'customer' })).toEqual(['customer']);
  });

  it('restores last persisted mode for vendor-enabled accounts and maps routes accurately', () => {
    const dualRoleUser = {
      role: 'vendor' as const,
      roles: ['customer', 'vendor'] as ('customer' | 'vendor')[],
      activeMode: 'customer' as const,
    };

    expect(resolveStartupActiveMode(dualRoleUser, 'vendor')).toBe('vendor');
    expect(resolveModeHomeRoute('vendor')).toBe('/(app)/(business-tabs)/home');

    expect(resolveStartupActiveMode(dualRoleUser, 'customer')).toBe('customer');
    expect(resolveModeHomeRoute('customer')).toBe('/(app)/(tabs)/dashboard');
  });

  it('persists and clears last active mode in storage safely', () => {
    expect(readPersistedActiveMode()).toBeNull();

    writePersistedActiveMode('vendor');
    expect(readPersistedActiveMode()).toBe('vendor');

    mockStore.set(LAST_ACTIVE_MODE_KEY, 'corrupt_value');
    expect(readPersistedActiveMode()).toBeNull();

    clearPersistedActiveMode();
    expect(readPersistedActiveMode()).toBeNull();
  });

  it('uses ~400ms flip timing with exact 200ms midpoint swap', () => {
    expect(MODE_FLIP_DURATION_MS).toBe(400);
    expect(MODE_FLIP_HALF_MS).toBe(200);
  });
});

describe('Phase 2 Pure AMOLED Dark / Pure Light Business Mode Theme', () => {
  it('applies Pure Light (#FFFFFF) + distinct Business Indigo accent while preserving Traveler defaults', () => {
    expect(pureLightColors.accent).toBe('#00B37E');
    expect(pureLightColors.businessAccent).toBe('#4F46E5');

    const bizLight = buildBusinessTheme(lightTheme as any);
    expect(bizLight.colors.background).toBe('#FFFFFF');
    expect(bizLight.colors.surface).toBe('#FFFFFF');
    expect(bizLight.colors.surfaceMuted).toBe('#F6F7F8');
    expect(bizLight.colors.border).toBe('#E7E8EB');
    expect(bizLight.colors.accent).toBe('#4F46E5');
    expect(bizLight.colors.primary).toBe('#4F46E5');
    expect(bizLight.colors.businessAccent).toBe('#4F46E5');
  });

  it('applies Pure AMOLED Dark (#000000) + zero shadows + Business Indigo accent even from tinted presets', () => {
    expect(pureDarkColors.accent).toBe('#00E0A1');
    expect(pureDarkColors.businessAccent).toBe('#818CF8');

    const bizDark = buildBusinessTheme(darkTheme as any);
    expect(bizDark.colors.background).toBe('#000000');
    expect(bizDark.colors.surface).toBe('#0B0B0C');
    expect(bizDark.colors.surfaceElevated).toBe('#141416');
    expect(bizDark.colors.border).toBe('#232326');
    expect(bizDark.colors.accent).toBe('#818CF8');
    expect(bizDark.colors.primary).toBe('#818CF8');
    expect(bizDark.shadows.sm.elevation).toBe(0);
    expect(bizDark.shadows.md.shadowOpacity).toBe(0);

    // Passing a colored preset like midnight must still enforce pure #000000 in Business Mode
    const bizFromTinted = buildBusinessTheme(themePresets.midnight as any);
    expect(bizFromTinted.colors.background).toBe('#000000');
    expect(bizFromTinted.colors.surface).toBe('#0B0B0C');
    expect(bizFromTinted.colors.accent).toBe('#818CF8');
  });
});

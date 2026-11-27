export interface IUserPreferences {
  defaultCurrency: string;
  language: string;
  theme: 'light' | 'dark' | 'system';
  timezone: string;
  notifications: {
    push: boolean;
    email: boolean;
    sms: boolean;
    expenseAdded: boolean;
    settlementReminder: boolean;
    monthlyReport: boolean;
  };
  appearance?: {
    themePreset?: string;
    backgroundType: 'color' | 'image';
    backgroundColor: string | null;
    backgroundImage: string | null;
    fontColor?: string | null;
    cardSurfaceStyle?: 'solid' | 'glass' | 'soft' | 'outlined';
    backgroundBlur: number;
    backgroundImagePosition: { x: number; y: number; scale: number };
  };
}

export interface IBankingDetails {
  upiId?: string;
  upiVerified?: boolean;
  bankAccount?: {
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    accountHolderName: string;
  };
  walletDetails?: {
    provider: 'paytm' | 'phonepe' | 'googlepay' | 'amazonpay';
    walletId: string;
  };
}

export interface IUserStats {
  totalGroups: number;
  totalExpenses: number;
  totalSettled: number;
  totalPending: number;
  lastActiveAt: string;
  accountCreatedAt: string;
}

export type CanonicalUserRole = 'customer' | 'vendor' | 'admin';
export type UserActiveMode = 'customer' | 'vendor';

export interface IUser {
  _id: string;
  firebaseUid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  avatar?: string;
  phoneNumber?: string;
  bio?: string;
  role:
    | 'user'
    | 'premium'
    | 'business'
    | 'admin'
    | 'superadmin'
    | 'customer'
    | 'vendor';
  roles?: CanonicalUserRole[];
  activeMode?: UserActiveMode;
  totalOwedAcrossTrips: number;
  totalLentAcrossTrips: number;
  friendIds: string[];
  preferences: IUserPreferences;
  bankingDetails: IBankingDetails;
  stats: IUserStats;
  isActive: boolean;
  hasPassword?: boolean;
  passwordUpdatedAt?: string | null;
  twoFactorEnabled?: boolean;
  twoFactorEnabledAt?: string | null;
  twoFactorBackupCodesRemaining?: number;
  onboardingCompleted?: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

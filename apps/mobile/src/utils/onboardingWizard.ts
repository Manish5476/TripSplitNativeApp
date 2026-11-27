import { MMKVStorage } from './storage';
import {
  businessProfileFormSchema,
  extractZodFieldErrors,
} from './businessValidation';

export const WIZARD_STEPS = [
  { key: 'type', title: 'Business Type', subtitle: 'Choose your category' },
  { key: 'basic', title: 'Basic Info', subtitle: 'Name, contact & overview' },
  { key: 'location', title: 'Location', subtitle: 'Address & map pin' },
  { key: 'photos', title: 'Photos', subtitle: 'Cover & gallery images' },
  {
    key: 'service',
    title: 'First Service',
    subtitle: 'Initial pricing & unit',
  },
  {
    key: 'review',
    title: 'Review & Submit',
    subtitle: 'Check & publish for review',
  },
] as const;

export type OnboardingStepKey = (typeof WIZARD_STEPS)[number]['key'];

export const WIZARD_DRAFT_STORAGE_KEY = 'vendor_business_onboarding_draft_v1';

export interface WizardDraftService {
  id: string;
  serviceName: string;
  serviceType: string;
  price: string;
  priceUnit: string;
  description: string;
  attributes?: Record<string, any>;
}

export interface OnboardingWizardDraft {
  stepIndex: number;
  category: string | null;
  subcategory: string;
  businessName: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  websiteUrl: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  googleMapsUrl: string;
  latitude: string;
  longitude: string;
  coverPhotoUrl: string;
  galleryUrls: string[];
  initialServices: WizardDraftService[];
  updatedAt: string;
}

export function createEmptyOnboardingDraft(
  defaults?: Partial<OnboardingWizardDraft>,
): OnboardingWizardDraft {
  return {
    stepIndex: 0,
    category: null,
    subcategory: '',
    businessName: '',
    description: '',
    phone: '',
    whatsapp: '',
    email: '',
    websiteUrl: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
    googleMapsUrl: '',
    latitude: '',
    longitude: '',
    coverPhotoUrl: '',
    galleryUrls: [],
    initialServices: [],
    updatedAt: new Date().toISOString(),
    ...defaults,
  };
}

export function saveOnboardingWizardDraft(draft: OnboardingWizardDraft): void {
  try {
    MMKVStorage.setObject(WIZARD_DRAFT_STORAGE_KEY, {
      ...draft,
      updatedAt: new Date().toISOString(),
    });
  } catch {
    // Non-fatal persistence failure
  }
}

export function loadOnboardingWizardDraft(): OnboardingWizardDraft | null {
  try {
    const raw = MMKVStorage.getObject<OnboardingWizardDraft>(
      WIZARD_DRAFT_STORAGE_KEY,
    );
    if (!raw || typeof raw !== 'object') return null;
    return createEmptyOnboardingDraft(raw);
  } catch {
    return null;
  }
}

export function clearOnboardingWizardDraft(): void {
  try {
    MMKVStorage.deleteItem(WIZARD_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore cleanup errors
  }
}

export function validateWizardStep(
  stepIndex: number,
  draft: OnboardingWizardDraft,
): { valid: boolean; errors: Record<string, string> } {
  if (stepIndex === 0) {
    if (!draft.category || !draft.category.trim()) {
      return {
        valid: false,
        errors: { category: 'Please select a business category to continue' },
      };
    }
    return { valid: true, errors: {} };
  }

  if (stepIndex === 1) {
    const step2Schema = businessProfileFormSchema.pick({
      businessName: true,
      description: true,
      phone: true,
      whatsapp: true,
      email: true,
      websiteUrl: true,
    });
    const parsed = step2Schema.safeParse({
      businessName: draft.businessName,
      description: draft.description || undefined,
      phone: draft.phone,
      whatsapp: draft.whatsapp || undefined,
      email: draft.email,
      websiteUrl: draft.websiteUrl || undefined,
    });
    if (!parsed.success) {
      return { valid: false, errors: extractZodFieldErrors(parsed) };
    }
    return { valid: true, errors: {} };
  }

  if (stepIndex === 2) {
    const step3Schema = businessProfileFormSchema.pick({
      address: true,
      city: true,
      state: true,
      country: true,
      postalCode: true,
      googleMapsUrl: true,
      latitude: true,
      longitude: true,
    });
    const parsed = step3Schema.safeParse({
      address: draft.address || undefined,
      city: draft.city,
      state: draft.state || undefined,
      country: draft.country || undefined,
      postalCode: draft.postalCode || undefined,
      googleMapsUrl: draft.googleMapsUrl || undefined,
      latitude: draft.latitude || undefined,
      longitude: draft.longitude || undefined,
    });
    if (!parsed.success) {
      return { valid: false, errors: extractZodFieldErrors(parsed) };
    }
    return { valid: true, errors: {} };
  }

  if (stepIndex === 3 || stepIndex === 4) {
    return { valid: true, errors: {} };
  }

  // Final Review & Submit step validates full profile form
  const fullParsed = businessProfileFormSchema.safeParse({
    businessName: draft.businessName,
    category: draft.category || '',
    description: draft.description || undefined,
    phone: draft.phone,
    whatsapp: draft.whatsapp || undefined,
    email: draft.email,
    websiteUrl: draft.websiteUrl || undefined,
    googleMapsUrl: draft.googleMapsUrl || undefined,
    address: draft.address || undefined,
    city: draft.city,
    state: draft.state || undefined,
    country: draft.country || undefined,
    postalCode: draft.postalCode || undefined,
    latitude: draft.latitude || undefined,
    longitude: draft.longitude || undefined,
  });

  if (!fullParsed.success) {
    return { valid: false, errors: extractZodFieldErrors(fullParsed) };
  }
  return { valid: true, errors: {} };
}

/**
 * Canonical Color Tokens for TripSplit
 * Pure AMOLED Dark (#000000) and Clean Light (#FFFFFF)
 * No muddy mid-tones, no translucent gray card films.
 */

export interface SemanticColorTokens {
  // Core surfaces
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;

  // Borders
  border: string;
  borderStrong: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;

  // Brand accent (Traveler Mode)
  accent: string;
  accentOn: string;

  // Business Mode accent (pure AMOLED/Light shell)
  businessAccent: string;
  businessAccentOn: string;

  // Money & status semantics
  positive: string;
  negative: string;
  warning: string;

  // Modal scrim
  overlay: string;
}

export const darkColors: SemanticColorTokens = {
  background: '#000000',
  surface: '#0B0B0C',
  surfaceElevated: '#141416',
  surfaceMuted: '#141416',
  border: '#232326',
  borderStrong: '#34343A',
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0A8',
  textTertiary: '#6B6B73',
  accent: '#00E0A1',
  accentOn: '#00110B',
  businessAccent: '#818CF8',
  businessAccentOn: '#080B1A',
  positive: '#22E58B',
  negative: '#FF5C6C',
  warning: '#FFB547',
  overlay: 'rgba(0,0,0,0.72)',
};

export const lightColors: SemanticColorTokens = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#F6F7F8',
  border: '#E7E8EB',
  borderStrong: '#D3D5DA',
  textPrimary: '#0A0A0B',
  textSecondary: '#5B5F66',
  textTertiary: '#8C9097',
  accent: '#00B37E',
  accentOn: '#FFFFFF',
  businessAccent: '#4F46E5',
  businessAccentOn: '#FFFFFF',
  positive: '#0E9F63',
  negative: '#E5384F',
  warning: '#D98A00',
  overlay: 'rgba(0,0,0,0.4)',
};

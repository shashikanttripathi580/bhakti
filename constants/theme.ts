/**
 * Devotional Theme Constants for Bhakti
 * Includes primary saffron, background-dark, surface-dark, and accent-gold.
 */

export const COLORS = {
  // Brand / Devotional Colors
  primary: '#FF7F50', // Saffron / Bhagwa
  primaryLight: '#FFA07A',
  primaryDark: '#E05A2B',
  primaryGradientStart: '#FF7F50',
  primaryGradientEnd: '#FF4500',

  // Dark Theme Background & Surfaces
  backgroundDark: '#121212',
  backgroundDarkElevated: '#181818',
  surfaceDark: '#1E1E1E',
  surfaceDarkHover: '#2A2A2A',
  surfaceDarkActive: '#333333',
  cardBorder: '#2E2E2E',

  // Devotional Accents & Highlights
  accentGold: '#FFD700',
  accentGoldLight: '#FFE57F',
  accentGoldMuted: '#B89700',
  accentAmber: '#FFBF00',
  accentCrimson: '#DC143C', // Kumkum / Tilak Red

  // Typography & Content Colors
  textLight: '#FFFFFF',
  textSecondary: '#E0E0E0',
  textMuted: '#9E9E9E',
  textSubtle: '#6E6E6E',

  // Status & Utility Colors
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',
  border: '#2A2A2A',
  divider: '#222222',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const TYPOGRAPHY = {
  headerSize: 28,
  titleSize: 20,
  bodySize: 16,
  captionSize: 12,
  fontWeights: {
    regular: '400',
    medium: '500',
    semiBold: '600',
    bold: '700',
  },
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const DEVOTIONAL_THEME = {
  colors: COLORS,
  spacing: SPACING,
  typography: TYPOGRAPHY,
  radii: RADII,
};

export default DEVOTIONAL_THEME;

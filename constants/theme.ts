/**
 * Devotional Theme Constants for Nirakaar Bhaktimay
 * Supports both Sacred Dark Mode and Warm Chandan Light Mode.
 */

export type ThemeMode = 'dark' | 'light';
export type ThemePreference = 'dark' | 'light' | 'system';

export interface AppTheme {
  mode: ThemeMode;
  isDark: boolean;
  statusBar: 'light' | 'dark';

  // Backgrounds & Surfaces
  background: string;
  backgroundElevated: string;
  surface: string;
  surfaceAlt: string;
  surfaceSubtle: string;
  surfacePressed: string;

  // Borders & Dividers
  border: string;
  borderSubtle: string;
  divider: string;

  // Brand & Devotional Accents
  primary: string;
  primarySoft: string;
  primaryBorder: string;
  gold: string;
  goldBright: string;
  goldSoft: string;
  goldBorder: string;

  // Typography
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textSubtle: string;

  // Specific Component Surfaces
  chipBg: string;
  chipActiveBg: string;
  inputBg: string;
  omBadgeBg: string;
  refrainBg: string;
  lyricBoxBg: string;
  lyricBoxBorder: string;
  seekTrackBg: string;

  // Navigation & Controls
  tabBarBg: string;
  tabBarBorder: string;
  tabBarInactive: string;
  switchTrackOff: string;
  switchThumb: string;

  // Overlays & Modals
  modalBackdrop: string;
  modalCardBg: string;

  // Feedback / Status Banners
  warningBg: string;
  warningBorder: string;
  warningText: string;
  successText: string;
  errorText: string;

  // Media Overlay Badges (on dark/photo thumbnails)
  mediaBadgeBg: string;
  shadowColor: string;
}

export const DARK_THEME: AppTheme = {
  mode: 'dark',
  isDark: true,
  statusBar: 'light',

  background: '#121212',
  backgroundElevated: '#141414',
  surface: '#1E1E1E',
  surfaceAlt: '#1A1A1A',
  surfaceSubtle: '#171717',
  surfacePressed: '#262626',

  border: '#2A2A2A',
  borderSubtle: '#222222',
  divider: '#262626',

  primary: '#FF7F50',
  primarySoft: 'rgba(255, 127, 80, 0.15)',
  primaryBorder: 'rgba(255, 127, 80, 0.35)',
  gold: '#FFD700',
  goldBright: '#FFD700',
  goldSoft: 'rgba(255, 215, 0, 0.12)',
  goldBorder: 'rgba(255, 215, 0, 0.38)',

  textPrimary: '#FFFFFF',
  textSecondary: '#E5E5E5',
  textMuted: '#A3A3A3',
  textSubtle: '#737373',

  chipBg: '#1E1E1E',
  chipActiveBg: 'rgba(255, 127, 80, 0.22)',
  inputBg: '#121212',
  omBadgeBg: '#1E1410',
  refrainBg: 'rgba(36, 26, 20, 0.72)',
  lyricBoxBg: 'rgba(0, 0, 0, 0.45)',
  lyricBoxBorder: 'rgba(255, 255, 255, 0.08)',
  seekTrackBg: '#262626',

  tabBarBg: '#121212',
  tabBarBorder: '#1E1E1E',
  tabBarInactive: '#888888',
  switchTrackOff: '#333333',
  switchThumb: '#FFFFFF',

  modalBackdrop: 'rgba(10, 10, 10, 0.9)',
  modalCardBg: '#181818',

  warningBg: 'rgba(69, 26, 3, 0.45)',
  warningBorder: 'rgba(146, 64, 14, 0.45)',
  warningText: '#FCD34D',
  successText: '#34D399',
  errorText: '#F87171',

  mediaBadgeBg: 'rgba(18, 18, 18, 0.78)',
  shadowColor: '#000000',
};

export const LIGHT_THEME: AppTheme = {
  mode: 'light',
  isDark: false,
  statusBar: 'dark',

  background: '#FFF8EE',
  backgroundElevated: '#FFF3E2',
  surface: '#FFFFFF',
  surfaceAlt: '#FDF4E7',
  surfaceSubtle: '#F6EAD7',
  surfacePressed: '#EFE0CB',

  border: '#E9D5BC',
  borderSubtle: '#F1E2CF',
  divider: '#ECD9C2',

  primary: '#EA580C',
  primarySoft: 'rgba(234, 88, 12, 0.12)',
  primaryBorder: 'rgba(234, 88, 12, 0.34)',
  gold: '#B45309',
  goldBright: '#D97706',
  goldSoft: 'rgba(217, 119, 6, 0.12)',
  goldBorder: 'rgba(217, 119, 6, 0.38)',

  textPrimary: '#1F150E',
  textSecondary: '#3B2A1E',
  textMuted: '#6B5344',
  textSubtle: '#8C7465',

  chipBg: '#FFFFFF',
  chipActiveBg: 'rgba(234, 88, 12, 0.14)',
  inputBg: '#FFFBF5',
  omBadgeBg: '#FEF3C7',
  refrainBg: '#FEF3C7',
  lyricBoxBg: '#FDF4E7',
  lyricBoxBorder: '#E9D5BC',
  seekTrackBg: '#E6D2B8',

  tabBarBg: '#FFFFFF',
  tabBarBorder: '#E9D5BC',
  tabBarInactive: '#7C6657',
  switchTrackOff: '#D6C4AE',
  switchThumb: '#FFFFFF',

  modalBackdrop: 'rgba(31, 21, 14, 0.68)',
  modalCardBg: '#FFFFFF',

  warningBg: '#FEF3C7',
  warningBorder: '#F59E0B',
  warningText: '#92400E',
  successText: '#059669',
  errorText: '#DC2626',

  mediaBadgeBg: 'rgba(18, 18, 18, 0.78)',
  shadowColor: '#8B5A2B',
};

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

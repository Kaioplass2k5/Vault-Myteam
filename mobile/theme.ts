// src/theme/tokens.ts — Single Source of Truth cho toàn bộ Component & Prototype Screens

export const lightColors = {
  primary: '#6745C4',
  primaryPressed: '#442C8C',
  primarySurface: '#F0EAFE',
  aiPrimary: '#7C3AED',
  aiAccent: '#06B6D4',
  aiSurface: '#F5F3FF',
  streak: '#F59E0B',
  xpGold: '#EAB308',
  heartCoral: '#F43F5E',
  success: '#16A34A',
  successSurface: '#F0FDF4',
  error: '#DC2626',
  errorSurface: '#FEF2F2',
  warning: '#D97706',
  warningSurface: '#FFFBEB',
  background: '#F6F4EF',
  surface: '#FFFFFF',
  border: '#DBD5E3',
  textPrimary: '#201B2B',
  textSecondary: '#655D71',
  textOnPrimary: '#FFFFFF',
} as const;

export const darkColors: Record<keyof typeof lightColors, string> = {
  primary: '#7855C8',
  primaryPressed: '#6745C4',
  primarySurface: '#1E1B4B',
  aiPrimary: '#8B5CF6',
  aiAccent: '#22D3EE',
  aiSurface: '#2E1065',
  streak: '#FBBF24',
  xpGold: '#FACC15',
  heartCoral: '#FB7185',
  success: '#22C55E',
  successSurface: '#052E16',
  error: '#F87171',
  errorSurface: '#450A0A',
  warning: '#FBBF24',
  warningSurface: '#451A03',
  background: '#201B2B',
  surface: '#2A2437',
  border: '#4E435F',
  textPrimary: '#F6F4EF',
  textSecondary: '#C4B8CF',
  textOnPrimary: '#FFFFFF',
};

export const typography = {
  headingLg: { fontSize: 24, lineHeight: 32, fontWeight: '700' as const },
  questionTitle: { fontSize: 20, lineHeight: 28, fontWeight: '700' as const },
  headingMd: { fontSize: 18, lineHeight: 26, fontWeight: '600' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  aiBody: { fontSize: 15, lineHeight: 23, fontWeight: '400' as const },
  buttonLabel: { fontSize: 16, lineHeight: 20, fontWeight: '600' as const },
  caption: { fontSize: 14, lineHeight: 20, fontWeight: '500' as const },
  micro: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  full: 9999,
} as const;

export const layout = {
  minTouchTarget: 48,
  screenPadding: 16,
} as const;

export const createTheme = (mode: 'light' | 'dark' = 'light') => ({
  mode,
  colors: mode === 'dark' ? darkColors : lightColors,
  typography,
  spacing,
  radius,
  layout,
});

export const tokens = createTheme('light');
export type AppTheme = ReturnType<typeof createTheme>;

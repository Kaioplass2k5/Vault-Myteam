// src/theme/tokens.ts — Single Source of Truth cho toàn bộ Component & Prototype Screens

export const lightColors = {
  primary: '#4F46E5',
  primaryPressed: '#4338CA',
  primarySurface: '#EEF2FF',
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
  background: '#F8FAFC',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textOnPrimary: '#FFFFFF',
} as const;

export const darkColors: Record<keyof typeof lightColors, string> = {
  primary: '#6366F1',
  primaryPressed: '#4F46E5',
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
  background: '#0F172A',
  surface: '#1E293B',
  border: '#334155',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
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

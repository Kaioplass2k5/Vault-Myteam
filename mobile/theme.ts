const lightAccents = {
  sky:   {ink: '#174DB2', surface: '#D5EBFF'},
  grape: {ink: '#612B9C', surface: '#ECD9FF'},
  mango: {ink: '#704600', surface: '#FFE38A'},
  melon: {ink: '#923D14', surface: '#FFD6B3'},
  mint:  {ink: '#00634E', surface: '#BFF4DE'},
  rose:  {ink: '#9D295D', surface: '#FFD5E6'},
} as const;

type AccentPalette = Record<keyof typeof lightAccents, {ink: string; surface: string}>;
const darkAccents: AccentPalette = {
  sky:   {ink: '#A9D6FF', surface: '#19365B'},
  grape: {ink: '#E1BCFF', surface: '#412653'},
  mango: {ink: '#FFDF77', surface: '#4D3915'},
  melon: {ink: '#FFBD8C', surface: '#522D24'},
  mint:  {ink: '#84EDC7', surface: '#133E37'},
  rose:  {ink: '#FFB9D3', surface: '#51283C'},
};

export const lightColors = {
  primary: '#2854D8',
  primaryPressed: '#173CA8',
  primarySurface: '#E4EDFF',
  heroSurface: '#FFDA63',
  heroInk: '#292344',
  heroMuted: '#664315',
  heroArt: '#CBB4FF',
  coral: lightAccents.melon.ink,
  coralSurface: lightAccents.melon.surface,
  aiPrimary: lightAccents.grape.ink,
  aiAccent: lightAccents.sky.ink,
  aiSurface: lightAccents.grape.surface,
  streak: lightAccents.melon.ink,
  xpGold: lightAccents.mango.ink,
  heartCoral: lightAccents.rose.ink,
  success: '#126544',
  successSurface: '#CEF4DA',
  error: '#A52039',
  errorSurface: '#FFE3E7',
  warning: lightAccents.mango.ink,
  warningSurface: lightAccents.mango.surface,
  background: '#F7F8FF',
  surface: '#FFFFFF',
  surfaceMuted: '#ECF0FB',
  border: '#D8DDED',
  controlBorder: '#75829D',
  disabledSurface: '#E8EBF3',
  disabledText: '#526078',
  textPrimary: '#202844',
  textSecondary: '#515D76',
  textOnPrimary: '#FFFFFF',
} as const;

export const darkColors: Record<keyof typeof lightColors, string> = {
  primary: '#9BBBFF',
  primaryPressed: '#7EA2FF',
  primarySurface: '#253764',
  heroSurface: '#684B1C',
  heroInk: '#FFF4D5',
  heroMuted: '#FFE29C',
  heroArt: '#644A9B',
  coral: darkAccents.melon.ink,
  coralSurface: darkAccents.melon.surface,
  aiPrimary: darkAccents.grape.ink,
  aiAccent: darkAccents.sky.ink,
  aiSurface: darkAccents.grape.surface,
  streak: darkAccents.melon.ink,
  xpGold: darkAccents.mango.ink,
  heartCoral: darkAccents.rose.ink,
  success: '#8DE4AC',
  successSurface: '#153F30',
  error: '#FFB0B9',
  errorSurface: '#512635',
  warning: darkAccents.mango.ink,
  warningSurface: darkAccents.mango.surface,
  background: '#14182B',
  surface: '#1D243C',
  surfaceMuted: '#282F49',
  border: '#3B4360',
  controlBorder: '#7886A6',
  disabledSurface: '#2C334C',
  disabledText: '#ACB6CC',
  textPrimary: '#F6F7FF',
  textSecondary: '#BBC5DD',
  textOnPrimary: '#10204A',
};

export const typography = {
  headingLg: {fontSize: 28, lineHeight: 36, letterSpacing: -0.8, fontWeight: '800' as const},
  questionTitle: {fontSize: 21, lineHeight: 30, letterSpacing: -0.4, fontWeight: '700' as const},
  headingMd: {fontSize: 20, lineHeight: 28, letterSpacing: -0.35, fontWeight: '700' as const},
  body: {fontSize: 16, lineHeight: 25, fontWeight: '400' as const},
  aiBody: {fontSize: 15, lineHeight: 24, fontWeight: '400' as const},
  buttonLabel: {fontSize: 16, lineHeight: 22, fontWeight: '600' as const},
  caption: {fontSize: 14, lineHeight: 21, fontWeight: '500' as const},
  micro: {fontSize: 12, lineHeight: 17, fontWeight: '500' as const},
};

export const spacing = {xs: 4, sm: 8, md: 16, lg: 24, xl: 32} as const;
export const radius = {sm: 8, md: 14, lg: 20, full: 9999} as const;
export const layout = {minTouchTarget: 48, screenPadding: 16} as const;

export const createTheme = (mode: 'light' | 'dark' = 'light') => ({
  mode,
  colors: mode === 'dark' ? darkColors : lightColors,
  accents: mode === 'dark' ? darkAccents : lightAccents,
  typography,
  spacing,
  radius,
  layout,
});

export const tokens = createTheme('light');
export type AppTheme = ReturnType<typeof createTheme>;

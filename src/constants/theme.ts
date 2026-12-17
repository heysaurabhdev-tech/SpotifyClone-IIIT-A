
export const theme = {
  background: '#121212',
  surface: '#181818',
  surfaceLight: '#242424',
  surfaceHighlight: '#2A2A2A',
  white: '#FFFFFF',
  text: '#FFFFFF',
  muted: '#B3B3B3',
  subtle: '#777777',
  green: '#1ED760',
  border: '#282828',
  black: '#000000',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};

export const radius = {
  small: 5,
  medium: 9,
  large: 15,
  round: 100,
};

// Compatibility with Expo starter components
export const Colors = {
  light: {
    text: '#171717',
    textSecondary: '#777777',
    background: '#FFFFFF',
    backgroundElement: '#F0F0F0',
    backgroundSelected: '#E5E5E5',
    tint: '#1ED760',
    icon: '#777777',
    tabIconDefault: '#777777',
    tabIconSelected: '#1ED760',
  },
  dark: {
    text: '#FFFFFF',
    textSecondary: '#B3B3B3',
    background: '#121212',
    backgroundElement: '#242424',
    backgroundSelected: '#2A2A2A',
    tint: '#1ED760',
    icon: '#B3B3B3',
    tabIconDefault: '#777777',
    tabIconSelected: '#1ED760',
  },
};

export type ThemeColor = keyof typeof Colors.light;

export const Spacing = {
  half:2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 20,
};

export const MaxContentWidth = 1200;

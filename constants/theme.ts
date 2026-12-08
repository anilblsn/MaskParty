import { DarkTheme, type Theme } from '@react-navigation/native';
import { Platform } from 'react-native';

export const Palette = {
  black: '#0D0D0D',
  surface: '#1A1A1A',
  surfaceElevated: '#242424',
  border: '#2A2A2A',
  accent: '#C41E3A',
  accentDark: '#8B1528',
  accentMuted: '#3D1515',
  gold: '#C9A962',
  text: '#F5F5F5',
  textSecondary: '#8A8A8A',
  textMuted: '#5A5A5A',
  gradientStart: '#0D0D0D',
  gradientMid: '#1A0A0A',
  gradientEnd: '#2D0A0A',
} as const;

export const Colors = {
  light: {
    text: Palette.text,
    background: Palette.black,
    tint: Palette.accent,
    icon: Palette.textSecondary,
    tabIconDefault: Palette.textSecondary,
    tabIconSelected: Palette.accent,
    surface: Palette.surface,
    border: Palette.border,
    accent: Palette.accent,
    gold: Palette.gold,
  },
  dark: {
    text: Palette.text,
    background: Palette.black,
    tint: Palette.accent,
    icon: Palette.textSecondary,
    tabIconDefault: Palette.textSecondary,
    tabIconSelected: Palette.accent,
    surface: Palette.surface,
    border: Palette.border,
    accent: Palette.accent,
    gold: Palette.gold,
  },
};

export const AppTheme: Theme = {
  ...DarkTheme,
  dark: true,
  colors: {
    ...DarkTheme.colors,
    primary: Palette.accent,
    background: Palette.black,
    card: Palette.surface,
    text: Palette.text,
    border: Palette.border,
    notification: Palette.accent,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

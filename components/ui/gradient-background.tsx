import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, type ViewProps } from 'react-native';

import { Palette } from '@/constants/theme';

type GradientBackgroundProps = ViewProps & {
  variant?: 'default' | 'subtle';
};

export function GradientBackground({
  style,
  variant = 'default',
  children,
  ...props
}: GradientBackgroundProps) {
  const colors =
    variant === 'subtle'
      ? ([Palette.black, Palette.gradientMid, Palette.black] as const)
      : ([Palette.gradientStart, Palette.gradientMid, Palette.gradientEnd] as const);

  return (
    <LinearGradient colors={colors} style={[styles.gradient, style]} {...props}>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
});

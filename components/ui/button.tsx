import { impact, ImpactFeedbackStyle } from '@/utils/haptics';
import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';

import { Palette } from '@/constants/theme';

type ButtonProps = PressableProps & {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost';
};

export function Button({ title, variant = 'primary', style, onPress, ...props }: ButtonProps) {
  const handlePress: PressableProps['onPress'] = (event) => {
    impact(ImpactFeedbackStyle.Light);
    onPress?.(event);
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'ghost' && styles.ghost,
        props.disabled && styles.disabled,
        pressed && !props.disabled && styles.pressed,
        style,
      ]}
      onPress={handlePress}
      {...props}>
      <Text
        style={[
          styles.label,
          variant === 'primary' && styles.primaryLabel,
          variant === 'secondary' && styles.secondaryLabel,
          variant === 'ghost' && styles.ghostLabel,
        ]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  primary: {
    backgroundColor: Palette.accent,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Palette.border,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  primaryLabel: {
    color: Palette.text,
  },
  secondaryLabel: {
    color: Palette.text,
  },
  ghostLabel: {
    color: Palette.textSecondary,
    fontWeight: '500',
  },
});

import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { impact, ImpactFeedbackStyle } from '@/utils/haptics';
import { PlatformPressable } from '@react-navigation/elements';
import { StyleSheet, Text, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Palette } from '@/constants/theme';

export function DiscoverTabButton({ style, ...props }: BottomTabBarButtonProps) {
  const focused = props.accessibilityState?.selected;

  return (
    <PlatformPressable
      {...props}
      style={[style, styles.button]}
      onPressIn={(ev) => {
        if (process.env.EXPO_OS === 'ios') {
          impact(ImpactFeedbackStyle.Medium);
        }
        props.onPressIn?.(ev);
      }}>
      <View style={styles.content}>
        <View style={[styles.circle, focused && styles.circleFocused]}>
          <IconSymbol size={30} name="sparkles" color={Palette.text} />
        </View>
        <Text style={[styles.label, focused && styles.labelFocused]}>Keşfet</Text>
      </View>
    </PlatformPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    top: -22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    gap: 4,
  },
  circle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Palette.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: Palette.black,
    shadowColor: Palette.accent,
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  circleFocused: {
    backgroundColor: Palette.accentDark,
    shadowOpacity: 0.65,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  labelFocused: {
    color: Palette.accent,
  },
});

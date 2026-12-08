import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { GradientBackground } from '@/components/ui/gradient-background';
import { APP_NAME } from '@/constants/branding';
import { Palette } from '@/constants/theme';

const LOGO = require('@/assets/images/iosicons/AppIcon~ios-marketing.png');

export function AnimatedSplash() {
  const logoScale = useSharedValue(0.82);
  const logoOpacity = useSharedValue(0);
  const glowScale = useSharedValue(0.9);
  const glowOpacity = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(16);
  const taglineOpacity = useSharedValue(0);
  const badgeOpacity = useSharedValue(0);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) });
    logoScale.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.back(1.2)) });

    glowOpacity.value = withDelay(200, withTiming(1, { duration: 800 }));
    glowScale.value = withDelay(
      200,
      withSequence(
        withTiming(1.08, { duration: 900, easing: Easing.out(Easing.cubic) }),
        withTiming(1, { duration: 600, easing: Easing.inOut(Easing.quad) }),
      ),
    );

    titleOpacity.value = withDelay(450, withTiming(1, { duration: 650 }));
    titleTranslateY.value = withDelay(450, withTiming(0, { duration: 650, easing: Easing.out(Easing.cubic) }));

    taglineOpacity.value = withDelay(700, withTiming(1, { duration: 600 }));
    badgeOpacity.value = withDelay(950, withTiming(1, { duration: 500 }));
  }, [
    badgeOpacity,
    glowOpacity,
    glowScale,
    logoOpacity,
    logoScale,
    taglineOpacity,
    titleOpacity,
    titleTranslateY,
  ]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value * 0.55,
    transform: [{ scale: glowScale.value }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
  }));

  const badgeStyle = useAnimatedStyle(() => ({
    opacity: badgeOpacity.value,
  }));

  return (
    <GradientBackground style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoWrap}>
          <Animated.View style={[styles.glow, glowStyle]} />
          <Animated.View style={[styles.logoRing, logoStyle]}>
            <Image source={LOGO} style={styles.logo} contentFit="cover" />
          </Animated.View>
        </View>

        <Animated.Text style={[styles.brand, titleStyle]}>{APP_NAME}</Animated.Text>
        <Animated.Text style={[styles.tagline, taglineStyle]}>Anonim. Özel. Gizli.</Animated.Text>

        <Animated.View style={[styles.badge, badgeStyle]}>
          <Text style={styles.badgeText}>Ücretli · Seçkin topluluk</Text>
        </Animated.View>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 14,
  },
  logoWrap: {
    width: 148,
    height: 148,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  glow: {
    position: 'absolute',
    width: 148,
    height: 148,
    borderRadius: 74,
    backgroundColor: Palette.accent,
  },
  logoRing: {
    width: 128,
    height: 128,
    borderRadius: 32,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Palette.accentDark,
    backgroundColor: Palette.black,
    shadowColor: Palette.accent,
    shadowOpacity: 0.45,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  brand: {
    fontSize: 38,
    fontWeight: '700',
    color: Palette.text,
    letterSpacing: 2,
  },
  tagline: {
    fontSize: 14,
    color: Palette.textSecondary,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
  badge: {
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(201, 169, 98, 0.35)',
    backgroundColor: 'rgba(201, 169, 98, 0.12)',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.gold,
    letterSpacing: 0.6,
  },
});

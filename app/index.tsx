import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { GradientBackground } from '@/components/ui/gradient-background';
import { APP_NAME } from '@/constants/branding';
import { Palette } from '@/constants/theme';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <GradientBackground style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.hero}>
        <View style={styles.logoMark}>
          <Ionicons name="eye-off-outline" size={36} color={Palette.accent} />
        </View>
        <Text style={styles.brand}>{APP_NAME}</Text>
        <Text style={styles.tagline}>Anonim. Özel. Gizli.</Text>
      </View>

      <View style={styles.features}>
        <FeatureItem icon="at-outline" text="Sadece @kullanıcı adları görünür" />
        <FeatureItem icon="lock-closed-outline" text="Sadece seçilmiş eşleşmeler" />
        <FeatureItem icon="sparkles-outline" text="Anonim sohbet deneyimi" />
      </View>

      <View style={styles.actions}>
        <Button title="Giriş Yap" onPress={() => router.push('/login')} />
        <Button title="Kayıt Ol" variant="secondary" onPress={() => router.push('/register')} />
        <Text style={styles.disclaimer}>
          Devam ederek Gizlilik Politikası ve Kullanım Koşullarını kabul etmiş olursun.
        </Text>
      </View>
    </GradientBackground>
  );
}

function FeatureItem({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.featureRow}>
      <Ionicons name={icon} size={20} color={Palette.accent} />
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 28,
    justifyContent: 'space-between',
  },
  hero: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  logoMark: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Palette.accentMuted,
    borderWidth: 1,
    borderColor: Palette.accentDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  brand: {
    fontSize: 40,
    fontWeight: '700',
    color: Palette.text,
    letterSpacing: 1.5,
  },
  tagline: {
    fontSize: 16,
    color: Palette.textSecondary,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  features: {
    gap: 16,
    marginBottom: 40,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  featureText: {
    fontSize: 15,
    color: Palette.textSecondary,
    letterSpacing: 0.2,
  },
  actions: {
    gap: 12,
    paddingBottom: 16,
  },
  disclaimer: {
    fontSize: 12,
    color: Palette.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
    paddingHorizontal: 12,
  },
});

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { GradientBackground } from '@/components/ui/gradient-background';
import { TextField } from '@/components/ui/text-field';
import { Palette } from '@/constants/theme';
import { useUser } from '@/contexts/user-context';
import { ApiError, loginUser } from '@/services/api';
import { toApiPhone } from '@/services/api-types';
import { extractPhoneDigits, formatPhoneNumber, isValidPhoneNumber } from '@/utils/phone';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { setSession } = useUser();
  const [phoneDigits, setPhoneDigits] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | undefined>();

  const phoneError = getPhoneError(phoneDigits, submitted);
  const canSubmit = !getPhoneError(phoneDigits, true);

  const handlePhoneChange = (text: string) => {
    setPhoneDigits(extractPhoneDigits(text));
    setApiError(undefined);
  };

  const handleSubmit = async () => {
    setSubmitted(true);
    setApiError(undefined);
    if (!canSubmit) return;

    setLoading(true);
    try {
      const response = await loginUser(toApiPhone(phoneDigits));
      await setSession(response.token, response.user);
      router.replace('/onboarding');
    } catch (err) {
      setApiError(err instanceof ApiError ? err.message : 'Giriş başarısız');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GradientBackground style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Pressable style={styles.backButton} onPress={() => router.back()} hitSlop={12}>
            <Ionicons name="arrow-back" size={24} color={Palette.text} />
          </Pressable>

          <View style={styles.header}>
            <Text style={styles.title}>Giriş Yap</Text>
            <Text style={styles.subtitle}>
              Kayıtlı telefon numaranla giriş yap. Anonim kimliğin seni bekliyor.
            </Text>
          </View>

          <View style={styles.form}>
            <TextField
              label="Telefon numarası"
              placeholder="(5XX) XXX XX XX"
              value={formatPhoneNumber(phoneDigits)}
              onChangeText={handlePhoneChange}
              keyboardType="phone-pad"
              error={phoneError || apiError}
            />
          </View>

          <View style={styles.actions}>
            <Button
              title={loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
              onPress={handleSubmit}
              disabled={loading || (submitted && !canSubmit)}
            />
            {loading ? <ActivityIndicator color={Palette.accent} /> : null}
            <Pressable onPress={() => router.push('/register')} style={styles.linkWrap}>
              <Text style={styles.link}>Hesabın yok mu? Kayıt ol</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientBackground>
  );
}

function getPhoneError(phoneDigits: string, show: boolean): string | undefined {
  if (!show) return undefined;
  if (!phoneDigits) return 'Telefon numarası gerekli';
  if (!isValidPhoneNumber(phoneDigits)) return 'Geçerli bir cep numarası gir (5XX XXX XX XX)';
  return undefined;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 28,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  header: {
    gap: 10,
    marginBottom: 36,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: Palette.text,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  form: {
    flex: 1,
  },
  actions: {
    gap: 16,
    marginTop: 32,
  },
  linkWrap: {
    alignItems: 'center',
  },
  link: {
    fontSize: 15,
    color: Palette.accent,
    fontWeight: '500',
  },
});

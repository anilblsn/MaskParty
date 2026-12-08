import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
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
import { extractPhoneDigits, formatPhoneNumber, isValidPhoneNumber } from '@/utils/phone';

const USERNAME_MIN = 3;
const USERNAME_MAX = 20;
const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const usernameError = getUsernameError(username, submitted);
  const phoneError = getPhoneError(phoneDigits, submitted);
  const canSubmit =
    !getUsernameError(username, true) && !getPhoneError(phoneDigits, true);

  const handlePhoneChange = (text: string) => {
    setPhoneDigits(extractPhoneDigits(text));
  };

  const handleSubmit = () => {
    setSubmitted(true);
    if (!canSubmit) return;
    router.push({
      pathname: '/register-identity',
      params: { username, phone: phoneDigits },
    });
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
            <Text style={styles.step}>Adım 1 / 2</Text>
            <Text style={styles.title}>Kayıt Ol</Text>
            <Text style={styles.subtitle}>
              Anonim kimliğini oluştur. Telefon numaran sadece doğrulama için kullanılır.
            </Text>
          </View>

          <View style={styles.form}>
            <TextField
              label="Kullanıcı adı"
              placeholder="maskeli_kullanici"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={USERNAME_MAX}
              error={usernameError}
            />
            <TextField
              label="Telefon numarası"
              placeholder="(5XX) XXX XX XX"
              value={formatPhoneNumber(phoneDigits)}
              onChangeText={handlePhoneChange}
              keyboardType="phone-pad"
              error={phoneError}
            />
          </View>

          <View style={styles.actions}>
            <Button title="Devam Et" onPress={handleSubmit} disabled={submitted && !canSubmit} />
            <Text style={styles.hint}>Numaran kimseyle paylaşılmaz.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientBackground>
  );
}

function getUsernameError(username: string, show: boolean): string | undefined {
  if (!show) return undefined;
  if (!username.trim()) return 'Kullanıcı adı gerekli';
  if (username.length < USERNAME_MIN) return `En az ${USERNAME_MIN} karakter olmalı`;
  if (!USERNAME_REGEX.test(username)) return 'Sadece harf, rakam ve _ kullanılabilir';
  return undefined;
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
  step: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.accent,
    letterSpacing: 1,
    textTransform: 'uppercase',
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
    gap: 20,
    flex: 1,
  },
  actions: {
    gap: 12,
    marginTop: 32,
  },
  hint: {
    fontSize: 13,
    color: Palette.textMuted,
    textAlign: 'center',
  },
});

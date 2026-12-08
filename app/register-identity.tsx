import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { GradientBackground } from '@/components/ui/gradient-background';
import { SelectionCard } from '@/components/ui/selection-card';
import { IDENTITY_OPTIONS, type IdentityId } from '@/constants/identity';
import { Palette } from '@/constants/theme';
import { useUser } from '@/contexts/user-context';
import { ApiError, registerUser } from '@/services/api';
import { toApiIdentity, toApiPhone } from '@/services/api-types';

export default function RegisterIdentityScreen() {
  const insets = useSafeAreaInsets();
  const { username, phone } = useLocalSearchParams<{ username?: string; phone?: string }>();
  const { setSession } = useUser();
  const [selected, setSelected] = useState<IdentityId | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const handleSubmit = async () => {
    setSubmitted(true);
    setError(undefined);
    if (!selected || !username || !phone) return;

    setLoading(true);
    try {
      const response = await registerUser({
        username,
        phone: toApiPhone(phone),
        identity: toApiIdentity(selected),
      });
      await setSession(response.token, response.user);
      router.replace('/onboarding');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Kayıt başarısız');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GradientBackground style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 },
        ]}
        showsVerticalScrollIndicator={false}>
        <Pressable style={styles.backButton} onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={Palette.text} />
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.step}>Adım 2 / 2</Text>
          <Text style={styles.title}>Kendini nasıl tanımlıyorsun?</Text>
          <Text style={styles.subtitle}>
            Bu bilgi eşleşmelerini kişiselleştirmek için kullanılır. İstediğin zaman
            değiştirebilirsin.
          </Text>
        </View>

        <View style={styles.options}>
          {IDENTITY_OPTIONS.map((option) => (
            <SelectionCard
              key={option.id}
              label={option.label}
              description={option.description}
              icon={option.icon}
              selected={selected === option.id}
              onPress={() => setSelected(option.id)}
            />
          ))}
        </View>

        {submitted && !selected ? (
          <Text style={styles.error}>Lütfen bir seçenek seç</Text>
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.actions}>
          <Button
            title={loading ? 'Kaydediliyor...' : 'Devam Et'}
            onPress={handleSubmit}
            disabled={loading || (submitted && !selected)}
          />
          {loading ? <ActivityIndicator color={Palette.accent} /> : null}
          {username ? (
            <Text style={styles.hint}>@{username} olarak devam ediyorsun</Text>
          ) : null}
        </View>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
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
    marginBottom: 32,
  },
  step: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.accent,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Palette.text,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  options: {
    gap: 12,
    flex: 1,
  },
  error: {
    fontSize: 13,
    color: Palette.accent,
    marginTop: 12,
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

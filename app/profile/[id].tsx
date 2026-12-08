import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProfileHeader } from '@/components/profile/profile-header';
import { Button } from '@/components/ui/button';
import { GradientBackground } from '@/components/ui/gradient-background';
import { getIdentityLabel } from '@/constants/home';
import type { MaskProfile } from '@/constants/home';
import { Palette } from '@/constants/theme';
import { useUser } from '@/contexts/user-context';
import { ApiError, getUserById, recordVisit } from '@/services/api';
import { connectSocket, emitProfileVisit } from '@/services/socket';
import { mapApiUserToProfile } from '@/utils/user-mappers';

export default function ProfileDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, token } = useUser();
  const [profile, setProfile] = useState<MaskProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  const recordProfileVisit = useCallback(
    async (profileId: string) => {
      if (!token || !user?.id || user.id === profileId) return;

      connectSocket(token);
      const sent = emitProfileVisit(profileId);
      if (!sent) {
        try {
          await recordVisit(profileId);
        } catch {
          // Ziyaret kaydı başarısız olsa da profil açılışını engelleme
        }
      }
    },
    [token, user?.id],
  );

  const loadProfile = useCallback(async () => {
    if (!id) {
      setError('Profil bulunamadı');
      setLoading(false);
      return;
    }

    try {
      setError(undefined);
      const response = await getUserById(id);
      setProfile(mapApiUserToProfile(response.user));
      void recordProfileVisit(response.user.id);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Profil yüklenemedi');
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [id, recordProfileVisit]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (loading) {
    return (
      <GradientBackground style={styles.container}>
        <ActivityIndicator color={Palette.accent} style={{ marginTop: insets.top + 80 }} />
      </GradientBackground>
    );
  }

  if (!profile) {
    return (
      <GradientBackground style={styles.container}>
        <View style={[styles.notFound, { paddingTop: insets.top + 24 }]}>
          <Text style={styles.notFoundText}>{error || 'Profil bulunamadı'}</Text>
          <Button title="Geri dön" onPress={() => router.back()} />
        </View>
      </GradientBackground>
    );
  }

  const identityLabel = getIdentityLabel(profile.identity);

  const handleMessage = () => {
    router.push({ pathname: '/chat/[id]', params: { id: profile.id } });
  };

  return (
    <GradientBackground variant="subtle" style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}>
        <ProfileHeader username={profile.username} isOnline={profile.isOnline} showBack />

        <View style={styles.section}>
          <View style={styles.metaRow}>
            <View style={styles.identityBadge}>
              <Text style={styles.identityText}>{identityLabel}</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Hakkında</Text>
          <Text style={styles.aboutText}>{profile.about}</Text>
        </View>

        <View style={styles.noteCard}>
          <Ionicons name="eye-off-outline" size={18} color={Palette.textMuted} />
          <Text style={styles.noteText}>
            Bu profilde yalnızca @kullanıcı adı görünür. Gerçek ad veya telefon numarası
            paylaşılmaz.
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Button title="Mesaj At" onPress={handleMessage} />
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    gap: 16,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  notFoundText: {
    fontSize: 18,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  section: {
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  identityBadge: {
    backgroundColor: Palette.accent,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  identityText: {
    fontSize: 12,
    color: Palette.text,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  sectionCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 18,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.text,
  },
  aboutText: {
    fontSize: 15,
    lineHeight: 23,
    color: Palette.textSecondary,
  },
  noteCard: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderRadius: 14,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textMuted,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
    backgroundColor: Palette.black,
  },
});

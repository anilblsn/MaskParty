import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { getIdentityLabel } from '@/constants/home';
import { Palette } from '@/constants/theme';
import { useUser } from '@/contexts/user-context';
import { ApiError, deleteAccount, updateAbout } from '@/services/api';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateLocalUser, signOut } = useUser();
  const [about, setAbout] = useState(user?.about ?? '');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    setAbout(user?.about ?? '');
  }, [user?.about]);

  const username = user?.username ?? 'maskeli_kullanici';

  const handleSaveAbout = async () => {
    const next = about.trim();
    if (!next) {
      setError('Hakkında yazısı gerekli');
      return;
    }

    setSaving(true);
    setError(undefined);
    setMessage(undefined);
    try {
      const response = await updateAbout(next);
      await updateLocalUser(response.user);
      setAbout(response.user.about);
      setMessage('Profil güncellendi');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Güncelleme başarısız');
    } finally {
      setSaving(false);
    }
  };

  const leaveToWelcome = () => {
    // Alert kapanmadan / tabs içinden replace bazen yutuluyor
    setTimeout(() => {
      if (router.canDismiss()) {
        router.dismissAll();
      }
      router.replace('/');
    }, 50);
  };

  const handleSignOut = () => {
    Alert.alert('Çıkış yap', 'Hesabından çıkmak istiyor musun?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        onPress: () => {
          void (async () => {
            await signOut();
            leaveToWelcome();
          })();
        },
      },
    ]);
  };

  const handleDelete = () => {
    Alert.alert(
      'Hesabı sil',
      'Hesabın kalıcı olarak silinecek. Emin misin?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setDeleting(true);
              setError(undefined);
              try {
                await deleteAccount();
                await signOut();
                leaveToWelcome();
              } catch (err) {
                const msg = err instanceof ApiError ? err.message : 'Hesap silinemedi';
                setError(msg);
                setDeleting(false);
                Alert.alert('Hesap silinemedi', msg);
              }
            })();
          },
        },
      ],
    );
  };

  return (
    <GradientBackground variant="subtle" style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
          ]}
          keyboardShouldPersistTaps="handled">
          <View style={styles.avatar}>
            <Ionicons name="eye-off-outline" size={40} color={Palette.accent} />
          </View>
          <Text style={styles.username}>@{username}</Text>
          {user?.identity ? (
            <View style={styles.identityBadge}>
              <Text style={styles.identityText}>{getIdentityLabel(user.identity)}</Text>
            </View>
          ) : null}
          <Text style={styles.note}>Kimse adını görmez — sadece bu kullanıcı adın görünür.</Text>

          <View style={styles.form}>
            <TextField
              label="Hakkında"
              placeholder="Kendini anonim olarak anlat..."
              value={about}
              onChangeText={setAbout}
              multiline
              maxLength={500}
              style={styles.aboutInput}
              error={error}
            />
            {message ? <Text style={styles.success}>{message}</Text> : null}
            <Button
              title={saving ? 'Kaydediliyor...' : 'Hakkında Güncelle'}
              onPress={handleSaveAbout}
              disabled={saving || deleting}
            />
            {saving || deleting ? <ActivityIndicator color={Palette.accent} /> : null}
          </View>

          <View style={styles.actions}>
            <Button
              title="Çıkış Yap"
              variant="secondary"
              onPress={handleSignOut}
              disabled={saving || deleting}
            />
            <Pressable style={styles.deleteButton} onPress={handleDelete} disabled={deleting}>
              <Text style={styles.deleteText}>Hesabı Sil</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Palette.surface,
    borderWidth: 2,
    borderColor: Palette.accentDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  username: {
    fontSize: 28,
    fontWeight: '700',
    color: Palette.text,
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
  },
  note: {
    fontSize: 14,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  form: {
    width: '100%',
    marginTop: 20,
    gap: 12,
  },
  aboutInput: {
    minHeight: 110,
    paddingTop: 14,
    textAlignVertical: 'top',
  },
  success: {
    fontSize: 13,
    color: Palette.gold,
  },
  actions: {
    width: '100%',
    marginTop: 28,
    gap: 8,
  },
  deleteButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  deleteText: {
    fontSize: 15,
    color: Palette.accent,
    fontWeight: '600',
  },
});

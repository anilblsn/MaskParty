import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientBackground } from '@/components/ui/gradient-background';
import { ACTIVE_CHAT_ROOMS } from '@/constants/home';
import { Palette } from '@/constants/theme';

export default function ChatRoomScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const room = ACTIVE_CHAT_ROOMS.find((item) => item.id === id);

  if (!room) {
    return (
      <GradientBackground style={styles.container}>
        <View style={[styles.content, { paddingTop: insets.top + 24 }]}>
          <Text style={styles.error}>Oda bulunamadı</Text>
        </View>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground variant="subtle" style={styles.container}>
      <View style={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={Palette.text} />
        </Pressable>

        <Text style={styles.title}>{room.title}</Text>

        <View style={styles.liveCard}>
          <View style={styles.liveRow}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>Canlı · {room.activeUsers} kullanıcı içerde</Text>
          </View>
          <Text style={styles.subtitle}>{room.subtitle}</Text>
        </View>

        <View style={styles.placeholder}>
          <Ionicons name="chatbubbles-outline" size={48} color={Palette.textMuted} />
          <Text style={styles.placeholderTitle}>Sohbet odası</Text>
          <Text style={styles.placeholderText}>
            Burada yalnızca @kullanıcı adları görünür. Gerçek adlar paylaşılmaz.
          </Text>
        </View>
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
    gap: 20,
    flex: 1,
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
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Palette.text,
  },
  error: {
    fontSize: 16,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  liveCard: {
    backgroundColor: Palette.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 18,
    gap: 8,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.accent,
  },
  liveText: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.accent,
  },
  subtitle: {
    fontSize: 14,
    color: Palette.textSecondary,
    lineHeight: 20,
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 32,
  },
  placeholderTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Palette.text,
  },
  placeholderText: {
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
});

import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ChatRoom } from '@/constants/home';
import { Palette } from '@/constants/theme';

type ChatRoomCardProps = {
  room: ChatRoom;
  onPress?: () => void;
};

export function ChatRoomCard({ room, onPress }: ChatRoomCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.iconWrap}>
        <Ionicons name="chatbubbles-outline" size={22} color={Palette.accent} />
      </View>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{room.title}</Text>
          {room.isLive ? (
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>Canlı</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.subtitle}>{room.subtitle}</Text>
        <View style={styles.metaRow}>
          <Ionicons name="people-outline" size={14} color={Palette.textSecondary} />
          <Text style={styles.metaText}>{room.activeUsers} kullanıcı içerde</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={Palette.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 18,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Palette.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.text,
  },
  subtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  metaText: {
    fontSize: 13,
    color: Palette.text,
    fontWeight: '500',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Palette.accentMuted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.accent,
  },
  liveText: {
    fontSize: 11,
    color: Palette.accent,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});

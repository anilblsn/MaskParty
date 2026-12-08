import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientBackground } from '@/components/ui/gradient-background';
import { NOTIFICATIONS, type AppNotification, type NotificationType } from '@/constants/notifications';
import { Palette } from '@/constants/theme';

const ICONS: Record<NotificationType, keyof typeof Ionicons.glyphMap> = {
  message: 'chatbubble-outline',
  match: 'heart-outline',
  room: 'chatbubbles-outline',
  system: 'shield-checkmark-outline',
};

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();

  const handlePress = (item: AppNotification) => {
    if (item.type === 'message' || item.type === 'match') {
      router.push('/(tabs)/messages');
      return;
    }
    if (item.type === 'room') {
      router.push('/(tabs)');
    }
  };

  return (
    <GradientBackground variant="subtle" style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={Palette.text} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.title}>Bildirimler</Text>
          <Text style={styles.subtitle}>Anonim bildirimler · ad görünmez</Text>
        </View>
      </View>

      <FlatList
        data={NOTIFICATIONS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 16 },
          NOTIFICATIONS.length === 0 && styles.listEmpty,
        ]}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="notifications-outline" size={48} color={Palette.textMuted} />
            <Text style={styles.emptyTitle}>Bildirim yok</Text>
            <Text style={styles.emptyText}>Yeni mesaj ve eşleşmeler burada görünecek.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <NotificationRow item={item} onPress={() => handlePress(item)} />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </GradientBackground>
  );
}

function NotificationRow({
  item,
  onPress,
}: {
  item: AppNotification;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.row, !item.read && styles.rowUnread]} onPress={onPress}>
      <View style={[styles.iconWrap, !item.read && styles.iconWrapUnread]}>
        <Ionicons name={ICONS[item.type]} size={20} color={item.read ? Palette.textSecondary : Palette.accent} />
      </View>
      <View style={styles.rowContent}>
        <View style={styles.rowTop}>
          <Text style={[styles.rowTitle, !item.read && styles.rowTitleUnread]}>{item.title}</Text>
          <Text style={styles.time}>{item.time}</Text>
        </View>
        <Text style={styles.body} numberOfLines={2}>
          {item.body}
        </Text>
      </View>
      {!item.read ? <View style={styles.unreadDot} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 16,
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
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Palette.text,
  },
  subtitle: {
    fontSize: 14,
    color: Palette.textMuted,
  },
  list: {
    paddingHorizontal: 20,
  },
  listEmpty: {
    flex: 1,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 14,
  },
  rowUnread: {
    backgroundColor: 'rgba(196, 30, 58, 0.06)',
    marginHorizontal: -12,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapUnread: {
    borderColor: Palette.accentDark,
    backgroundColor: Palette.accentMuted,
  },
  rowContent: {
    flex: 1,
    gap: 4,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  rowTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  rowTitleUnread: {
    color: Palette.text,
    fontWeight: '700',
  },
  time: {
    fontSize: 12,
    color: Palette.textMuted,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.accent,
    marginTop: 8,
  },
  separator: {
    height: 1,
    backgroundColor: Palette.border,
  },
  emptyState: {
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Palette.text,
    marginTop: 8,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
});

import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientBackground } from '@/components/ui/gradient-background';
import { Palette } from '@/constants/theme';
import { useUnreadMessages } from '@/contexts/unread-messages-context';
import { useUser } from '@/contexts/user-context';
import { ApiError, getConversations } from '@/services/api';
import type { Conversation } from '@/services/api-types';
import { formatMessageTime } from '@/utils/user-mappers';

export default function MessagesScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const { refreshUnreadCount } = useUnreadMessages();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  const loadConversations = useCallback(async () => {
    try {
      setError(undefined);
      const response = await getConversations();
      setConversations(response.conversations);
      await refreshUnreadCount();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Mesajlar yüklenemedi');
    } finally {
      setLoading(false);
    }
  }, [refreshUnreadCount]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadConversations();
    }, [loadConversations]),
  );

  return (
    <GradientBackground variant="subtle" style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title}>Mesajlar</Text>
        <Text style={styles.subtitle}>Yalnızca @kullanıcı adları görünür</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={Palette.accent} style={{ marginTop: 40 }} />
      ) : error ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Yüklenemedi</Text>
          <Text style={styles.emptyText}>{error}</Text>
          <Pressable onPress={loadConversations}>
            <Text style={styles.retry}>Tekrar dene</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.user.id}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: insets.bottom + 16 },
            conversations.length === 0 && styles.listEmpty,
          ]}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="chatbubbles-outline" size={48} color={Palette.textMuted} />
              <Text style={styles.emptyTitle}>Henüz mesaj yok</Text>
              <Text style={styles.emptyText}>
                Keşfet&apos;ten bir profile gidip anonim sohbet başlatabilirsin.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <MessageRow
              conversation={item}
              currentUserId={user?.id}
              onPress={() =>
                router.push({ pathname: '/chat/[id]', params: { id: item.user.id } })
              }
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </GradientBackground>
  );
}

function MessageRow({
  conversation,
  currentUserId,
  onPress,
}: {
  conversation: Conversation;
  currentUserId?: string;
  onPress: () => void;
}) {
  const unread =
    currentUserId &&
    conversation.lastMessage.from !== currentUserId &&
    !conversation.lastMessage.read
      ? 1
      : 0;

  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={styles.avatar}>
        <Ionicons name="eye-off-outline" size={22} color={Palette.accent} />
      </View>

      <View style={styles.rowContent}>
        <View style={styles.rowTop}>
          <Text style={styles.username}>@{conversation.user.username}</Text>
          <Text style={styles.time}>{formatMessageTime(conversation.lastMessage.createdAt)}</Text>
        </View>
        <View style={styles.rowBottom}>
          <Text style={styles.preview} numberOfLines={1}>
            {conversation.lastMessage.text}
          </Text>
          {unread > 0 ? (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{unread}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 4,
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
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowContent: {
    flex: 1,
    gap: 4,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  username: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.text,
  },
  time: {
    fontSize: 12,
    color: Palette.textMuted,
  },
  rowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  preview: {
    flex: 1,
    fontSize: 14,
    color: Palette.textSecondary,
  },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Palette.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.text,
  },
  separator: {
    height: 1,
    backgroundColor: Palette.border,
  },
  emptyState: {
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 32,
    marginTop: 40,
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
  retry: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: '600',
    color: Palette.accent,
  },
});

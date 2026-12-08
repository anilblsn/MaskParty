import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientBackground } from '@/components/ui/gradient-background';
import { Palette } from '@/constants/theme';
import { useUnreadMessages } from '@/contexts/unread-messages-context';
import { useUser } from '@/contexts/user-context';
import { ApiError, getChatWithUser } from '@/services/api';
import type { ApiMessage, ApiUser } from '@/services/api-types';
import { connectSocket, getSocket, sendSocketMessage } from '@/services/socket';

type UiMessage = {
  id: string;
  text: string;
  fromMe: boolean;
};

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, token } = useUser();
  const { refreshUnreadCount } = useUnreadMessages();
  const [peer, setPeer] = useState<ApiUser | null>(null);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const mapMessages = useCallback(
    (items: ApiMessage[]): UiMessage[] =>
      items.map((item) => ({
        id: item.id,
        text: item.text,
        fromMe: item.from === user?.id,
      })),
    [user?.id],
  );

  useEffect(() => {
    if (!id) return;

    let mounted = true;

    async function loadChat() {
      try {
        setError(undefined);
        const response = await getChatWithUser(id);
        if (!mounted) return;
        setPeer(response.user);
        setMessages(mapMessages(response.messages));
        await refreshUnreadCount();
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof ApiError ? err.message : 'Sohbet yüklenemedi');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadChat();
    return () => {
      mounted = false;
    };
  }, [id, mapMessages, refreshUnreadCount]);

  useEffect(() => {
    if (!token) return;

    const socket = connectSocket(token);

    const onNewMessage = (payload: ApiMessage) => {
      if (!id) return;
      const isRelevant =
        (payload.from === id && payload.to === user?.id) ||
        (payload.to === id && payload.from === user?.id);

      if (!isRelevant) return;

      setMessages((current) => {
        if (current.some((item) => item.id === payload.id)) return current;
        return [
          ...current,
          {
            id: payload.id,
            text: payload.text,
            fromMe: payload.from === user?.id,
          },
        ];
      });
    };

    socket.on('message:new', onNewMessage);
    return () => {
      socket.off('message:new', onNewMessage);
    };
  }, [token, id, user?.id]);

  const handleSend = async () => {
    const text = draft.trim();
    if (!text || !id || sending) return;

    if (!getSocket()?.connected && token) {
      connectSocket(token);
    }

    setSending(true);
    setError(undefined);
    try {
      const ack = await sendSocketMessage(id, text);
      if ('error' in ack && ack.error) {
        setError(ack.error);
        return;
      }

      if ('ok' in ack && ack.ok && ack.message) {
        setMessages((current) => {
          if (current.some((item) => item.id === ack.message.id)) return current;
          return [
            ...current,
            {
              id: ack.message.id,
              text: ack.message.text,
              fromMe: true,
            },
          ];
        });
        setDraft('');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <GradientBackground variant="subtle" style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={Palette.text} />
        </Pressable>
        <View style={styles.headerInfo}>
          <Text style={styles.headerUsername}>
            @{peer?.username ?? 'kullanici'}
          </Text>
          <Text style={styles.headerHint}>Anonim mesaj · ad görünmez</Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator color={Palette.accent} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.messageList,
            messages.length === 0 && styles.messageListEmpty,
          ]}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="chatbubble-ellipses-outline" size={40} color={Palette.textMuted} />
              <Text style={styles.emptyTitle}>İlk mesajını gönder</Text>
              <Text style={styles.emptyText}>
                @{peer?.username} ile anonim sohbete başla. Kimse gerçek adını görmez.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.fromMe ? styles.bubbleMe : styles.bubbleThem]}>
              <Text style={styles.bubbleText}>{item.text}</Text>
            </View>
          )}
        />
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={insets.bottom}>
        <View style={[styles.inputBar, { paddingBottom: insets.bottom + 12 }]}>
          <TextInput
            style={styles.input}
            placeholder="Mesaj yaz..."
            placeholderTextColor={Palette.textMuted}
            value={draft}
            onChangeText={setDraft}
            multiline
            maxLength={500}
          />
          <Pressable
            style={[styles.sendButton, (!draft.trim() || sending) && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={!draft.trim() || sending}>
            <Ionicons name="send" size={20} color={Palette.text} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </GradientBackground>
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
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
  headerInfo: {
    flex: 1,
    gap: 2,
  },
  headerUsername: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.text,
  },
  headerHint: {
    fontSize: 12,
    color: Palette.textMuted,
  },
  messageList: {
    padding: 16,
    gap: 10,
  },
  messageListEmpty: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    gap: 10,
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
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    marginBottom: 8,
  },
  bubbleMe: {
    alignSelf: 'flex-end',
    backgroundColor: Palette.accent,
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    alignSelf: 'flex-start',
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 21,
    color: Palette.text,
  },
  error: {
    color: Palette.accent,
    textAlign: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
    fontSize: 13,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
    backgroundColor: Palette.black,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 100,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: Palette.text,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },
});

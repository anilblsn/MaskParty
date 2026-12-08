import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { useUser } from '@/contexts/user-context';
import { getConversations } from '@/services/api';
import type { ApiMessage } from '@/services/api-types';
import { connectSocket } from '@/services/socket';

type UnreadMessagesContextValue = {
  unreadCount: number;
  refreshUnreadCount: () => Promise<void>;
};

const UnreadMessagesContext = createContext<UnreadMessagesContextValue | null>(null);

function countUnreadConversations(
  conversations: { lastMessage: ApiMessage }[],
  userId: string,
): number {
  return conversations.reduce((total, item) => {
    const isIncoming = item.lastMessage.from !== userId;
    const isUnread = !item.lastMessage.read;
    return total + (isIncoming && isUnread ? 1 : 0);
  }, 0);
}

export function UnreadMessagesProvider({ children }: { children: ReactNode }) {
  const { user, token } = useUser();
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    if (!token || !user?.id) {
      setUnreadCount(0);
      return;
    }

    try {
      const response = await getConversations();
      setUnreadCount(countUnreadConversations(response.conversations, user.id));
    } catch {
      // Sessiz: badge güncellenemese de sohbet akışı bozulmasın
    }
  }, [token, user?.id]);

  useEffect(() => {
    if (!token || !user?.id) {
      setUnreadCount(0);
      return;
    }

    void refreshUnreadCount();

    const socket = connectSocket(token);

    const onNewMessage = (payload: ApiMessage) => {
      if (payload.to === user.id && payload.from !== user.id) {
        void refreshUnreadCount();
      }
    };

    socket.on('message:new', onNewMessage);
    return () => {
      socket.off('message:new', onNewMessage);
    };
  }, [token, user?.id, refreshUnreadCount]);

  const value = useMemo(
    () => ({ unreadCount, refreshUnreadCount }),
    [unreadCount, refreshUnreadCount],
  );

  return (
    <UnreadMessagesContext.Provider value={value}>{children}</UnreadMessagesContext.Provider>
  );
}

export function useUnreadMessages() {
  const context = useContext(UnreadMessagesContext);
  if (!context) {
    throw new Error('useUnreadMessages must be used within UnreadMessagesProvider');
  }
  return context;
}

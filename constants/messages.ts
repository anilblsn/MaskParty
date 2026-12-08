export type MessageThread = {
  id: string;
  username: string;
  lastMessage: string;
  time: string;
  unread: number;
  isOnline: boolean;
};

export const MESSAGE_THREADS: MessageThread[] = [
  {
    id: '1',
    username: 'gece_kusu',
    lastMessage: 'Bu gece sohbet etmek ister misin?',
    time: '22:14',
    unread: 2,
    isOnline: true,
  },
  {
    id: '2',
    username: 'kirmizi_maske',
    lastMessage: 'Anonim kalalım, tamam mı?',
    time: 'Dün',
    unread: 0,
    isOnline: true,
  },
  {
    id: '3',
    username: 'vip_shadow',
    lastMessage: 'Anonim sohbette görüşmek güzel.',
    time: 'Pzt',
    unread: 0,
    isOnline: false,
  },
];

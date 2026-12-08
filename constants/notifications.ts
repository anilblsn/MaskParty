export type NotificationType = 'message' | 'match' | 'room' | 'system';

export type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  time: string;
  read: boolean;
  username?: string;
};

export const NOTIFICATIONS: AppNotification[] = [
  {
    id: '1',
    type: 'message',
    title: 'Yeni mesaj',
    body: '@gece_kusu sana bir mesaj gönderdi.',
    time: '5 dk önce',
    read: false,
    username: 'gece_kusu',
  },
  {
    id: '2',
    type: 'match',
    title: 'Yeni eşleşme',
    body: '@kirmizi_maske ile eşleştin. Anonim sohbete başlayabilirsin.',
    time: '1 saat önce',
    read: false,
    username: 'kirmizi_maske',
  },
  {
    id: '3',
    type: 'room',
    title: 'Sohbet odası aktif',
    body: 'Gece Sohbeti odasında 40 kullanıcı var. Katılmak ister misin?',
    time: '3 saat önce',
    read: true,
  },
  {
    id: '4',
    type: 'system',
    title: 'Gizlilik hatırlatması',
    body: 'Private Mask’te kimse adını görmez — yalnızca @kullanıcı adın görünür.',
    time: 'Dün',
    read: true,
  },
];

import type { IdentityId } from '@/constants/identity';
import { IDENTITY_OPTIONS } from '@/constants/identity';

export type MaskProfile = {
  id: string;
  username: string;
  tagline: string;
  mood: string;
  isOnline: boolean;
  about: string;
  identity: IdentityId;
  interestedIn: IdentityId[];
};

export type ChatRoom = {
  id: string;
  title: string;
  subtitle: string;
  activeUsers: number;
  isLive: boolean;
};

export const TONIGHT_PROFILES: MaskProfile[] = [
  {
    id: '1',
    username: 'gece_kusu',
    tagline: 'Gizemli sohbetler, yavaş tempo',
    mood: 'Gece',
    isOnline: true,
    about:
      'Geceleri aktifim. Derin sohbetler ve anonim flört arıyorum. Gerçek kimliğimi paylaşmam — sadece @kullanıcı adım görünür.',
    identity: 'female',
    interestedIn: ['male'],
  },
  {
    id: '2',
    username: 'kirmizi_maske',
    tagline: 'Cesur ve seçici',
    mood: 'Tutku',
    isOnline: true,
    about:
      'Cesur ve net biriyim. Samimi ve gizli bir deneyim arıyorum. Seçici eşleşmelere açığım.',
    identity: 'male',
    interestedIn: ['female', 'couple'],
  },
  {
    id: '3',
    username: 'sessiz_flort',
    tagline: 'Anonim kal, yakınlaş',
    mood: 'Sakin',
    isOnline: false,
    about:
      'Acele etmeyen, yavaş ilerleyen bağlantılar tercih ederim. Önce sohbet, sonra yakınlaşma.',
    identity: 'couple',
    interestedIn: ['male', 'female'],
  },
  {
    id: '4',
    username: 'vip_shadow',
    tagline: 'Gizli bağlantılar',
    mood: 'Exclusive',
    isOnline: true,
    about:
      'Gizlilik ve saygı benim için her şeyden önce gelir. Anonim sohbetlere açığım.',
    identity: 'male',
    interestedIn: ['female'],
  },
];

export const ACTIVE_CHAT_ROOMS: ChatRoom[] = [
  {
    id: '1',
    title: 'Gece Sohbeti',
    subtitle: 'Sadece @kullanıcı adları görünür',
    activeUsers: 40,
    isLive: true,
  },
  {
    id: '2',
    title: 'Flört Köşesi',
    subtitle: 'Anonim tanışma odası',
    activeUsers: 28,
    isLive: true,
  },
  {
    id: '3',
    title: 'Derin Sohbet',
    subtitle: 'Yavaş tempo, seçilmiş üyeler',
    activeUsers: 15,
    isLive: true,
  },
];

export function getProfileById(id: string): MaskProfile | undefined {
  return TONIGHT_PROFILES.find((profile) => profile.id === id);
}

export function getIdentityLabel(identity: IdentityId): string {
  return IDENTITY_OPTIONS.find((option) => option.id === identity)?.label ?? identity;
}

export function getInterestLabel(interest: IdentityId): string {
  return getIdentityLabel(interest);
}

export function getInterestLabels(interestedIn: IdentityId[]): string[] {
  return interestedIn.map(getInterestLabel);
}

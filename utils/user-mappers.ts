import type { MaskProfile } from '@/constants/home';
import type { ApiUser } from '@/services/api-types';
import { fromApiIdentity } from '@/services/api-types';

export function mapApiUserToProfile(user: ApiUser): MaskProfile {
  return {
    id: user.id,
    username: user.username,
    tagline: user.about?.trim() || 'Anonim üye',
    mood: 'Mask',
    isOnline: false,
    about: user.about?.trim() || 'Henüz bir hakkında yazısı yok.',
    identity: fromApiIdentity(user.identity),
    interestedIn: [],
  };
}

export function formatMessageTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const sameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (sameDay) {
    return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  }

  return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
}

export function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return 'Az önce';
  if (minutes < 60) return `${minutes} dk önce`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} saat önce`;

  const days = Math.floor(hours / 24);
  if (days === 1) return 'Dün';
  if (days < 7) return `${days} gün önce`;

  return formatMessageTime(iso);
}

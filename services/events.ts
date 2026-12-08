import { EVENTS_FEED_URL } from '@/constants/events';

export type PartyEvent = {
  id: string;
  title: string;
  description: string;
  start: string;
  end?: string;
  city: string;
  venue?: string;
  category: string;
  price: string;
  isFree: boolean;
  sourceUrl: string;
  coverUrl?: string;
};

type ComeAloneEvent = {
  id?: string;
  title?: string;
  description?: string;
  start?: string;
  end?: string | null;
  city?: string;
  venue?: string | null;
  category?: string;
  price?: string;
  is_free?: boolean;
  source_url?: string;
  cover_url?: string | null;
};

type ComeAloneFeed = {
  events?: ComeAloneEvent[];
};

function mapEvent(item: ComeAloneEvent, index: number): PartyEvent | null {
  if (!item.title || !item.start) return null;

  return {
    id: item.id || `event-${index}`,
    title: item.title,
    description: item.description?.trim() || 'Detay için kaynak sayfasına bak.',
    start: item.start,
    end: item.end ?? undefined,
    city: item.city || 'İstanbul',
    venue: item.venue ?? undefined,
    category: item.category || 'Etkinlik',
    price: item.is_free ? 'Ücretsiz' : item.price || 'Kaynak sayfasına bak',
    isFree: Boolean(item.is_free),
    sourceUrl: item.source_url || '',
    coverUrl: item.cover_url ?? undefined,
  };
}

export async function getUpcomingEvents(): Promise<PartyEvent[]> {
  const response = await fetch(EVENTS_FEED_URL);
  if (!response.ok) {
    throw new Error('Etkinlikler yüklenemedi');
  }

  const data = (await response.json()) as ComeAloneFeed;
  return (data.events ?? [])
    .map(mapEvent)
    .filter((item): item is PartyEvent => item !== null)
    .slice(0, 12);
}

export async function getEventById(id: string): Promise<PartyEvent | null> {
  const events = await getUpcomingEvents();
  return events.find((item) => item.id === id) ?? null;
}

export function formatEventDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleString('tr-TR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

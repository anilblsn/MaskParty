import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Palette } from '@/constants/theme';
import { formatEventDate, type PartyEvent } from '@/services/events';

type EventCardProps = {
  event: PartyEvent;
  onPress?: () => void;
};

export function EventCard({ event, onPress }: EventCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      {event.coverUrl ? (
        <Image source={{ uri: event.coverUrl }} style={styles.cover} contentFit="cover" />
      ) : (
        <View style={styles.coverFallback}>
          <Ionicons name="calendar-outline" size={22} color={Palette.accent} />
        </View>
      )}
      <View style={styles.content}>
        <Text style={styles.category}>{event.category}</Text>
        <Text style={styles.title} numberOfLines={2}>
          {event.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {formatEventDate(event.start)}
          {event.venue ? ` · ${event.venue}` : ''}
        </Text>
        <Text style={styles.price}>{event.isFree ? 'Ücretsiz' : event.price}</Text>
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
    padding: 12,
    borderRadius: 18,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  cover: {
    width: 64,
    height: 64,
    borderRadius: 14,
    backgroundColor: Palette.accentMuted,
  },
  coverFallback: {
    width: 64,
    height: 64,
    borderRadius: 14,
    backgroundColor: Palette.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 3,
  },
  category: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.gold,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.text,
  },
  meta: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  price: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.text,
  },
});

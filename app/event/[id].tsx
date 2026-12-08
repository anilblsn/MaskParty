import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { GradientBackground } from '@/components/ui/gradient-background';
import { EVENTS_ATTRIBUTION } from '@/constants/events';
import { Palette } from '@/constants/theme';
import { formatEventDate, getEventById, type PartyEvent } from '@/services/events';

export default function EventDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [event, setEvent] = useState<PartyEvent | null>(null);
  const [loading, setLoading] = useState(true);

  const loadEvent = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }
    try {
      setEvent(await getEventById(id));
    } catch {
      setEvent(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  const openSource = async () => {
    if (!event?.sourceUrl) return;
    await WebBrowser.openBrowserAsync(event.sourceUrl);
  };

  if (loading) {
    return (
      <GradientBackground style={styles.container}>
        <ActivityIndicator color={Palette.accent} style={{ marginTop: insets.top + 80 }} />
      </GradientBackground>
    );
  }

  if (!event) {
    return (
      <GradientBackground style={styles.container}>
        <View style={[styles.content, { paddingTop: insets.top + 24 }]}>
          <Text style={styles.error}>Etkinlik bulunamadı</Text>
          <Button title="Geri dön" onPress={() => router.back()} />
        </View>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground variant="subtle" style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}>
        <Pressable style={styles.backButton} onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={Palette.text} />
        </Pressable>

        {event.coverUrl ? (
          <Image source={{ uri: event.coverUrl }} style={styles.cover} contentFit="cover" />
        ) : null}

        <Text style={styles.category}>{event.category}</Text>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.meta}>{formatEventDate(event.start)}</Text>
        <Text style={styles.meta}>
          {event.venue ? `${event.venue} · ` : ''}
          {event.city}
        </Text>
        <Text style={styles.price}>{event.isFree ? 'Ücretsiz giriş' : event.price}</Text>
        <Text style={styles.description}>{event.description}</Text>
        <Text style={styles.attribution}>{EVENTS_ATTRIBUTION}</Text>
      </ScrollView>

      {event.sourceUrl ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
          <Button title="Kaynak sayfasını aç" onPress={openSource} />
        </View>
      ) : null}
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    gap: 12,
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
  cover: {
    width: '100%',
    height: 180,
    borderRadius: 18,
    backgroundColor: Palette.surface,
  },
  category: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.gold,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: Palette.text,
    lineHeight: 32,
  },
  meta: {
    fontSize: 14,
    color: Palette.textSecondary,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.text,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textSecondary,
    marginTop: 8,
  },
  attribution: {
    fontSize: 12,
    color: Palette.textMuted,
    marginTop: 8,
  },
  error: {
    fontSize: 16,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
    backgroundColor: Palette.black,
  },
});

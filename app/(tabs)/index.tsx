import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatRoomCard } from '@/components/home/chat-room-card';
import { EventCard } from '@/components/home/event-card';
import { MaskProfileCard } from '@/components/home/mask-profile-card';
import { GradientBackground } from '@/components/ui/gradient-background';
import { ACTIVE_CHAT_ROOMS, type MaskProfile } from '@/constants/home';
import { EVENTS_ATTRIBUTION } from '@/constants/events';
import { APP_NAME } from '@/constants/branding';
import { Palette } from '@/constants/theme';
import { useUser } from '@/contexts/user-context';
import { getUsers } from '@/services/api';
import { getUpcomingEvents, type PartyEvent } from '@/services/events';
import { mapApiUserToProfile } from '@/utils/user-mappers';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const username = user?.username ?? 'maskeli_kullanici';
  const [profiles, setProfiles] = useState<MaskProfile[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [events, setEvents] = useState<PartyEvent[]>([]);

  const loadUsers = useCallback(async () => {
    try {
      const response = await getUsers();
      setTotalUsers(response.count ?? response.users.length);
      setProfiles(
        response.users
          .filter((item) => item.id !== user?.id)
          .map(mapApiUserToProfile)
          .slice(0, 8),
      );
    } catch {
      setTotalUsers(0);
      setProfiles([]);
    }
  }, [user?.id]);

  const loadEvents = useCallback(async () => {
    try {
      setEvents(await getUpcomingEvents());
    } catch {
      setEvents([]);
    }
  }, []);

  useEffect(() => {
    loadUsers();
    loadEvents();
  }, [loadUsers, loadEvents]);

  const handleRoomPress = (roomId: string) => {
    router.push({ pathname: '/room/[id]', params: { id: roomId } });
  };

  return (
    <GradientBackground variant="subtle" style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 },
        ]}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hoş geldin</Text>
            <Text style={styles.username}>@{username}</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              style={styles.iconButton}
              onPress={() => router.push('/notifications')}
              hitSlop={8}>
              <Ionicons name="notifications-outline" size={22} color={Palette.text} />
            </Pressable>
          </View>
        </View>

        <LinearGradient
          colors={[Palette.accentMuted, Palette.surface, Palette.black]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}>
          <View style={styles.heroBadgeRow}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>Anonim · Özel</Text>
            </View>
            <View style={styles.heroBadgeGold}>
              <Ionicons name="eye-off-outline" size={12} color={Palette.gold} />
              <Text style={styles.heroBadgeGoldText}>Gizli topluluk</Text>
            </View>
          </View>
          <Text style={styles.heroTitle}>Maskeni tak</Text>
          <Text style={styles.heroSubtitle}>
            {APP_NAME} anonim bir topluluktur. Kimse adını görmez — yalnızca @kullanıcı adları
            görünür. Şehirdeki etkinlikleri keşfet.
          </Text>
          <View style={styles.heroStats}>
            <StatItem value={String(totalUsers)} label="Aktif üye" />
            <View style={styles.statDivider} />
            <StatItem value={String(events.length)} label="Etkinlik" />
          </View>
        </LinearGradient>

        <SectionHeader title="Sana özel" subtitle="Sadece @kullanıcı adları" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.profileRow}>
          {profiles.map((profile) => (
            <MaskProfileCard
              key={profile.id}
              profile={profile}
              onPress={() => router.push({ pathname: '/profile/[id]', params: { id: profile.id } })}
            />
          ))}
        </ScrollView>

        <SectionHeader title="İstanbul etkinlikleri" subtitle="Ücretsiz açık veri · kayıt organizatörde" />
        <View style={styles.roomList}>
          {events.length === 0 ? (
            <Text style={styles.emptyEvents}>Şu an listelenecek etkinlik yok.</Text>
          ) : (
            events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onPress={() => router.push({ pathname: '/event/[id]', params: { id: event.id } })}
              />
            ))
          )}
          <Text style={styles.attribution}>{EVENTS_ATTRIBUTION}</Text>
        </View>

        <SectionHeader title="Aktif sohbet odaları" subtitle="Canlı oturumlar" />
        <View style={styles.roomList}>
          {ACTIVE_CHAT_ROOMS.map((room) => (
            <ChatRoomCard key={room.id} room={room} onPress={() => handleRoomPress(room.id)} />
          ))}
        </View>

        <View style={styles.tipCard}>
          <Ionicons name="information-circle-outline" size={20} color={Palette.gold} />
          <Text style={styles.tipText}>
            Profilde yalnızca maske ve @kullanıcı adın görünür. Gerçek adın asla paylaşılmaz.
          </Text>
        </View>
      </ScrollView>
    </GradientBackground>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionSubtitle}>{subtitle}</Text>
    </View>
  );
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: {
    fontSize: 14,
    color: Palette.textSecondary,
    marginBottom: 4,
  },
  username: {
    fontSize: 26,
    fontWeight: '700',
    color: Palette.text,
    letterSpacing: 0.5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: Palette.accentDark,
    gap: 12,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  heroBadge: {
    backgroundColor: Palette.accent,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  heroBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.text,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  heroBadgeGold: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(201, 169, 98, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(201, 169, 98, 0.3)',
  },
  heroBadgeGoldText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.gold,
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: Palette.text,
    lineHeight: 40,
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Palette.text,
  },
  statLabel: {
    fontSize: 11,
    color: Palette.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: Palette.border,
  },
  sectionHeader: {
    gap: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Palette.text,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Palette.textMuted,
  },
  profileRow: {
    gap: 12,
    paddingRight: 4,
  },
  roomList: {
    gap: 12,
  },
  emptyEvents: {
    fontSize: 14,
    color: Palette.textSecondary,
  },
  attribution: {
    fontSize: 12,
    color: Palette.textMuted,
  },
  tipCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(201, 169, 98, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(201, 169, 98, 0.2)',
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
});

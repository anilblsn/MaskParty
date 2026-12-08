import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientBackground } from '@/components/ui/gradient-background';
import { getIdentityLabel } from '@/constants/home';
import type { IdentityId } from '@/constants/identity';
import type { ProfileVisitor } from '@/constants/visitors';
import { Palette } from '@/constants/theme';
import { useUser } from '@/contexts/user-context';
import { ApiError, getVisits } from '@/services/api';
import type { ApiVisit } from '@/services/api-types';
import { fromApiIdentity } from '@/services/api-types';
import { connectSocket } from '@/services/socket';
import { formatRelativeTime } from '@/utils/user-mappers';

const IDENTITY_ICONS: Record<IdentityId, keyof typeof Ionicons.glyphMap> = {
  male: 'male',
  female: 'female',
  couple: 'people',
};

function mapVisitToVisitor(visit: ApiVisit): ProfileVisitor {
  return {
    id: visit.id,
    profileId: visit.visitor.id,
    username: visit.visitor.username,
    identity: fromApiIdentity(visit.visitor.identity),
    visitedAt: visit.visitedAt,
    visitCount: visit.visitCount,
  };
}

export default function VisitorsScreen() {
  const insets = useSafeAreaInsets();
  const { token } = useUser();
  const [visitors, setVisitors] = useState<ProfileVisitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  const loadVisits = useCallback(async () => {
    try {
      setError(undefined);
      const response = await getVisits();
      setVisitors(response.visits.map(mapVisitToVisitor));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ziyaretçiler yüklenemedi');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void loadVisits();
    }, [loadVisits]),
  );

  useEffect(() => {
    if (!token) return;

    const socket = connectSocket(token);

    const onVisitNew = () => {
      void loadVisits();
    };

    socket.on('visit:new', onVisitNew);
    return () => {
      socket.off('visit:new', onVisitNew);
    };
  }, [token, loadVisits]);

  return (
    <GradientBackground variant="subtle" style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title}>Ziyaretçiler</Text>
        <Text style={styles.subtitle}>Profilini ziyaret eden @kullanıcı adları</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={Palette.accent} style={{ marginTop: 40 }} />
      ) : error ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Yüklenemedi</Text>
          <Text style={styles.emptyText}>{error}</Text>
          <Pressable onPress={loadVisits}>
            <Text style={styles.retry}>Tekrar dene</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={visitors}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: insets.bottom + 16 },
            visitors.length === 0 && styles.listEmpty,
          ]}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="eye-outline" size={48} color={Palette.textMuted} />
              <Text style={styles.emptyTitle}>Henüz ziyaretçi yok</Text>
              <Text style={styles.emptyText}>
                Profilini ziyaret eden üyeler burada görünecek.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <VisitorRow
              visitor={item}
              onPress={() =>
                router.push({ pathname: '/profile/[id]', params: { id: item.profileId } })
              }
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </GradientBackground>
  );
}

function VisitorRow({
  visitor,
  onPress,
}: {
  visitor: ProfileVisitor;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={styles.avatar}>
        <Ionicons name="eye-off-outline" size={22} color={Palette.accent} />
      </View>

      <View style={styles.rowContent}>
        <View style={styles.rowTop}>
          <Text style={styles.username}>@{visitor.username}</Text>
          <Text style={styles.time}>{formatRelativeTime(visitor.visitedAt)}</Text>
        </View>
        <View style={styles.metaRow}>
          <View style={styles.identityBadge}>
            <Ionicons name={IDENTITY_ICONS[visitor.identity]} size={12} color={Palette.text} />
            <Text style={styles.identityText}>{getIdentityLabel(visitor.identity)}</Text>
          </View>
          {visitor.visitCount > 1 ? (
            <Text style={styles.visitCount}>{visitor.visitCount} ziyaret</Text>
          ) : null}
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color={Palette.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Palette.text,
  },
  subtitle: {
    fontSize: 14,
    color: Palette.textMuted,
  },
  list: {
    paddingHorizontal: 20,
  },
  listEmpty: {
    flex: 1,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowContent: {
    flex: 1,
    gap: 6,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  username: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.text,
  },
  time: {
    fontSize: 12,
    color: Palette.textMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  identityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: Palette.accent,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  identityText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.text,
  },
  visitCount: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  separator: {
    height: 1,
    backgroundColor: Palette.border,
  },
  emptyState: {
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 32,
    marginTop: 40,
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
  retry: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: '600',
    color: Palette.accent,
  },
});

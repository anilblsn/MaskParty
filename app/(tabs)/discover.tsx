import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DiscoverFilterModal } from '@/components/discover/discover-filter-modal';
import { MaskProfileCard } from '@/components/home/mask-profile-card';
import { GradientBackground } from '@/components/ui/gradient-background';
import {
  countActiveFilters,
  DEFAULT_DISCOVER_FILTERS,
  filterProfiles,
  type DiscoverFilters,
} from '@/constants/discover-filters';
import type { MaskProfile } from '@/constants/home';
import { Palette } from '@/constants/theme';
import { useUser } from '@/contexts/user-context';
import { ApiError, getUsers } from '@/services/api';
import { mapApiUserToProfile } from '@/utils/user-mappers';

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const [filters, setFilters] = useState<DiscoverFilters>(DEFAULT_DISCOVER_FILTERS);
  const [filterVisible, setFilterVisible] = useState(false);
  const [profiles, setProfiles] = useState<MaskProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const loadUsers = useCallback(async () => {
    try {
      setError(undefined);
      const response = await getUsers();
      const mapped = response.users
        .filter((item) => item.id !== user?.id)
        .map(mapApiUserToProfile);
      setProfiles(mapped);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Kullanıcılar yüklenemedi');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredProfiles = useMemo(
    () => filterProfiles(profiles, filters),
    [profiles, filters],
  );
  const activeFilterCount = countActiveFilters(filters);

  return (
    <GradientBackground variant="subtle" style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadUsers();
            }}
            tintColor={Palette.accent}
          />
        }>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Keşfet</Text>
            <Text style={styles.subtitle}>
              Profillerde yalnızca @kullanıcı adları görünür. Beğen, eşleş, anonim kal.
            </Text>
          </View>
          <Pressable
            style={[styles.filterButton, activeFilterCount > 0 && styles.filterButtonActive]}
            onPress={() => setFilterVisible(true)}
            hitSlop={8}>
            <Ionicons name="options-outline" size={22} color={Palette.text} />
            {activeFilterCount > 0 ? (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator color={Palette.accent} style={{ marginTop: 40 }} />
        ) : error ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Yüklenemedi</Text>
            <Text style={styles.emptyText}>{error}</Text>
            <Pressable onPress={loadUsers}>
              <Text style={styles.clearFilters}>Tekrar dene</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <Text style={styles.resultCount}>
              {filteredProfiles.length} profil
              {activeFilterCount > 0 ? ' · filtreli' : ''}
            </Text>

            {filteredProfiles.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="search-outline" size={40} color={Palette.textMuted} />
                <Text style={styles.emptyTitle}>Sonuç bulunamadı</Text>
                <Text style={styles.emptyText}>Filtreleri gevşetip tekrar dene.</Text>
                <Pressable onPress={() => setFilters(DEFAULT_DISCOVER_FILTERS)}>
                  <Text style={styles.clearFilters}>Filtreleri temizle</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.grid}>
                {filteredProfiles.map((profile) => (
                  <View key={profile.id} style={styles.gridItem}>
                    <MaskProfileCard
                      profile={profile}
                      fullWidth
                      onPress={() =>
                        router.push({ pathname: '/profile/[id]', params: { id: profile.id } })
                      }
                    />
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      <DiscoverFilterModal
        visible={filterVisible}
        filters={filters}
        onClose={() => setFilterVisible(false)}
        onApply={(next) => {
          setFilters(next);
          setFilterVisible(false);
        }}
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  headerText: {
    flex: 1,
    gap: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Palette.text,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textSecondary,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterButtonActive: {
    borderColor: Palette.accent,
    backgroundColor: Palette.accentMuted,
  },
  filterBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Palette.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filterBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.text,
  },
  resultCount: {
    fontSize: 13,
    color: Palette.textMuted,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridItem: {
    width: '48%',
  },
  emptyState: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Palette.text,
    marginTop: 4,
  },
  emptyText: {
    fontSize: 14,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  clearFilters: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: '600',
    color: Palette.accent,
  },
});

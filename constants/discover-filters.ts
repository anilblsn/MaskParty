import type { IdentityId } from '@/constants/identity';
import type { MaskProfile } from '@/constants/home';

export type DiscoverFilters = {
  identities: IdentityId[];
  interestedIn: IdentityId[];
  onlineOnly: boolean;
  moods: string[];
};

export const DEFAULT_DISCOVER_FILTERS: DiscoverFilters = {
  identities: [],
  interestedIn: [],
  onlineOnly: false,
  moods: [],
};

export const DISCOVER_MOODS = ['Gece', 'Tutku', 'Sakin', 'Exclusive'] as const;

export function countActiveFilters(filters: DiscoverFilters): number {
  return (
    filters.identities.length +
    filters.interestedIn.length +
    filters.moods.length +
    (filters.onlineOnly ? 1 : 0)
  );
}

export function filterProfiles(
  profiles: MaskProfile[],
  filters: DiscoverFilters,
): MaskProfile[] {
  return profiles.filter((profile) => {
    if (filters.onlineOnly && !profile.isOnline) return false;

    if (
      filters.identities.length > 0 &&
      !filters.identities.includes(profile.identity)
    ) {
      return false;
    }

    if (
      filters.interestedIn.length > 0 &&
      !filters.interestedIn.some((interest) => profile.interestedIn.includes(interest))
    ) {
      return false;
    }

    if (filters.moods.length > 0 && !filters.moods.includes(profile.mood)) {
      return false;
    }

    return true;
  });
}

export function toggleFilterValue<T extends string>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getIdentityLabel, type MaskProfile } from '@/constants/home';
import type { IdentityId } from '@/constants/identity';
import { Palette } from '@/constants/theme';

type MaskProfileCardProps = {
  profile: MaskProfile;
  onPress?: () => void;
  fullWidth?: boolean;
};

const IDENTITY_ICONS: Record<IdentityId, keyof typeof Ionicons.glyphMap> = {
  male: 'male',
  female: 'female',
  couple: 'people',
};

export function MaskProfileCard({ profile, onPress, fullWidth }: MaskProfileCardProps) {
  const identityLabel = getIdentityLabel(profile.identity);

  return (
    <Pressable style={[styles.card, fullWidth && styles.cardFullWidth]} onPress={onPress}>
      <LinearGradient
        colors={[Palette.surfaceElevated, Palette.accentMuted]}
        style={styles.gradient}>
        <View style={styles.topRow}>
          <View style={styles.avatar}>
            <Ionicons name="eye-off-outline" size={28} color={Palette.accent} />
            {profile.isOnline ? <View style={styles.onlineDot} /> : null}
          </View>
          <View style={styles.identityBadge}>
            <Ionicons name={IDENTITY_ICONS[profile.identity]} size={12} color={Palette.text} />
            <Text style={styles.identityText}>{identityLabel}</Text>
          </View>
        </View>
        <Text style={styles.username}>@{profile.username}</Text>
        <Text style={styles.tagline} numberOfLines={2}>
          {profile.tagline}
        </Text>
        <View style={styles.moodBadge}>
          <Text style={styles.moodText}>{profile.mood}</Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 168,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Palette.border,
  },
  cardFullWidth: {
    width: '100%',
  },
  gradient: {
    padding: 16,
    gap: 8,
    minHeight: 210,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  identityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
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
    letterSpacing: 0.3,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Palette.black,
    borderWidth: 1,
    borderColor: Palette.accentDark,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#3DDC84',
    borderWidth: 2,
    borderColor: Palette.black,
  },
  username: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.text,
    letterSpacing: 0.3,
  },
  tagline: {
    fontSize: 13,
    lineHeight: 18,
    color: Palette.textSecondary,
    flex: 1,
  },
  moodBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Palette.black,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  moodText: {
    fontSize: 11,
    color: Palette.accent,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});

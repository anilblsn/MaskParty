import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Palette } from '@/constants/theme';

type ProfileHeaderProps = {
  username: string;
  isOnline?: boolean;
  showBack?: boolean;
};

export function ProfileHeader({ username, isOnline, showBack }: ProfileHeaderProps) {
  return (
    <View style={[styles.wrapper, showBack && { marginTop: 0 }]}>
      {showBack ? (
        <Pressable style={styles.backButton} onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={Palette.text} />
        </Pressable>
      ) : null}

      <View style={styles.avatar}>
        <Ionicons name="eye-off-outline" size={44} color={Palette.accent} />
        {isOnline ? <View style={styles.onlineDot} /> : null}
      </View>

      <Text style={styles.username}>@{username}</Text>
      {isOnline !== undefined ? (
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, isOnline ? styles.statusOnline : styles.statusOffline]} />
          <Text style={styles.statusText}>{isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  backButton: {
    alignSelf: 'flex-start',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Palette.surface,
    borderWidth: 2,
    borderColor: Palette.accentDark,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#3DDC84',
    borderWidth: 3,
    borderColor: Palette.black,
  },
  username: {
    fontSize: 28,
    fontWeight: '700',
    color: Palette.text,
    letterSpacing: 0.5,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusOnline: {
    backgroundColor: '#3DDC84',
  },
  statusOffline: {
    backgroundColor: Palette.textMuted,
  },
  statusText: {
    fontSize: 14,
    color: Palette.textSecondary,
  },
});

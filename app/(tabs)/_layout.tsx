import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HapticTab } from '@/components/haptic-tab';
import { DiscoverTabButton } from '@/components/ui/discover-tab-button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Palette } from '@/constants/theme';
import { useUnreadMessages } from '@/contexts/unread-messages-context';

const TAB_BAR_CONTENT_HEIGHT = 64;

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { unreadCount } = useUnreadMessages();
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'android' ? 16 : 0);
  const tabBarHeight = TAB_BAR_CONTENT_HEIGHT + bottomInset;
  const messagesBadge = unreadCount > 99 ? '99+' : unreadCount > 0 ? unreadCount : undefined;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.dark.tint,
        tabBarInactiveTintColor: Colors.dark.tabIconDefault,
        tabBarStyle: {
          backgroundColor: Palette.surface,
          borderTopColor: Palette.border,
          borderTopWidth: 1,
          height: tabBarHeight,
          paddingTop: 8,
          paddingBottom: bottomInset,
        },
        tabBarItemStyle: {
          paddingBottom: Platform.OS === 'android' ? 4 : 0,
        },
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Ana Sayfa',
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="visitors"
        options={{
          title: 'Ziyaretçiler',
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="eye.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Keşfet',
          tabBarLabel: () => null,
          tabBarIcon: () => null,
          tabBarButton: (props) => <DiscoverTabButton {...props} />,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Mesajlar',
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="message.fill" color={color} />,
          tabBarBadge: messagesBadge,
          tabBarBadgeStyle: {
            backgroundColor: Palette.accent,
            color: Palette.text,
            fontSize: 11,
            fontWeight: '700',
            minWidth: 18,
            height: 18,
            lineHeight: 18,
          },
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="person.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}

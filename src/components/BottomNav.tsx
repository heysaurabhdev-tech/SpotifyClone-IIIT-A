
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { theme } from '../constants/theme';

export default function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  const tabs = [
    { label: 'Home', route: '/', icon: 'home-outline', active: 'home' },
    { label: 'Search', route: '/search', icon: 'search-outline', active: 'search' },
    { label: 'Your Library', route: '/library', icon: 'library-outline', active: 'library' },
  ] as const;

  const current =
    pathname === '/search'
      ? 'search'
      : pathname === '/library'
      ? 'library'
      : 'home';

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const selected = current === tab.active;

        return (
          <TouchableOpacity
            key={tab.label}
            style={styles.tab}
            activeOpacity={0.75}
            onPress={() => router.replace(tab.route)}
          >
            <Ionicons
              name={tab.icon as any}
              size={25}
              color={selected ? theme.white : theme.muted}
            />
            <Text style={[styles.label, selected && styles.activeLabel]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 68,
    backgroundColor: '#000000',
    borderTopWidth: 1,
    borderTopColor: '#181818',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  tab: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  label: {
    color: '#B3B3B3',
    fontSize: 11,
    fontWeight: '500',
  },
  activeLabel: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});

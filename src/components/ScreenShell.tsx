
import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import BottomNav from './BottomNav';
import MiniPlayer from './MiniPlayer';
import { theme } from '../constants/theme';

type Props = {
  children: React.ReactNode;
  showNav?: boolean;
  style?: ViewStyle;
};

export default function ScreenShell({
  children,
  showNav = true,
  style,
}: Props) {
  return (
    <SafeAreaView
      style={styles.safe}
      edges={['top', 'left', 'right']}
    >
      <View style={[styles.content, style]}>
        {children}
      </View>

      {showNav && <MiniPlayer />}
      {showNav && <BottomNav />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    flex: 1,
    backgroundColor: theme.background,
  },
});

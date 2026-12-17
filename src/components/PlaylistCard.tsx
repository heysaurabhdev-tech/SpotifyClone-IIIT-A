
import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Playlist } from '../constants/music';
import { theme } from '../constants/theme';

type Props = {
  item: Playlist;
  onPress?: () => void;
};

export default function PlaylistCard({ item, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      <Image source={{ uri: item.image }} style={styles.image} />
      <Text numberOfLines={1} style={styles.title}>{item.title}</Text>
      <Text numberOfLines={1} style={styles.subtitle}>{item.subtitle}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 155,
    marginRight: 15,
  },
  image: {
    width: 155,
    height: 155,
    borderRadius: 5,
    backgroundColor: theme.surfaceLight,
    marginBottom: 9,
  },
  title: {
    color: theme.white,
    fontSize: 14,
    fontWeight: '700',
  },
  subtitle: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 5,
  },
});

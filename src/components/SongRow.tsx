
import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { Song } from '../constants/music';
import { theme } from '../constants/theme';
import { useLikedSongs } from '../context/LikedSongsContext';

type Props = {
  song: Song;
  onPress?: () => void;
};

export default function SongRow({ song, onPress }: Props) {
  const { isLiked, toggleLike } = useLikedSongs();
  const liked = isLiked(song.id);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.songButton}
        onPress={onPress}
        activeOpacity={0.75}
      >
        <Image source={{ uri: song.image }} style={styles.image} />

        <View style={styles.info}>
          <Text numberOfLines={1} style={styles.title}>
            {song.title}
          </Text>

          <Text numberOfLines={1} style={styles.artist}>
            {song.artist} · {song.album}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.likeButton}
        onPress={() => toggleLike(song)}
        activeOpacity={0.7}
      >
        <Ionicons
          name={liked ? 'heart' : 'heart-outline'}
          size={23}
          color={liked ? theme.green : theme.muted}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
  },
  songButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  image: {
    width: 53,
    height: 53,
    borderRadius: 4,
    backgroundColor: theme.surfaceLight,
  },
  info: {
    flex: 1,
    marginLeft: 13,
  },
  title: {
    color: theme.white,
    fontSize: 15,
    fontWeight: '600',
  },
  artist: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 5,
  },
  likeButton: {
    padding: 11,
  },
});

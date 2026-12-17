
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  LayoutChangeEvent,
} from 'react-native';

import Svg, { Rect } from 'react-native-svg';
import { theme } from '../constants/theme';

type Props = {
  progress: number;
  onSeek: (progress: number) => void;
};

const heights = Array.from({ length: 48 }, (_, index) => {
  const value =
    Math.abs(Math.sin(index * 1.7) * 0.55) +
    Math.abs(Math.cos(index * 0.73) * 0.35);

  return 8 + value * 35;
});

export default function Waveform({ progress, onSeek }: Props) {
  const [width, setWidth] = useState(1);

  const safeProgress = Math.max(0, Math.min(progress, 1));

  const handleLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  };

  const handleTouch = (event: any) => {
    const position = Math.max(
      0,
      Math.min(event.nativeEvent.locationX, width)
    );

    onSeek(position / width);
  };

  const barWidth = 3;
  const gap = 3;
  const totalWidth = heights.length * (barWidth + gap) - gap;

  return (
    <View
      style={styles.container}
      onLayout={handleLayout}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={handleTouch}
      onResponderMove={handleTouch}
    >
      <Svg width="100%" height="54" viewBox={`0 0 ${totalWidth} 54`}>
        {heights.map((height, index) => {
          const x = index * (barWidth + gap);
          const isPlayed =
            (index + 1) / heights.length <= safeProgress;

          return (
            <Rect
              key={index}
              x={x}
              y={(54 - height) / 2}
              width={barWidth}
              height={height}
              rx={2}
              fill={isPlayed ? theme.green : '#555555'}
            />
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 54,
    justifyContent: 'center',
  },
});

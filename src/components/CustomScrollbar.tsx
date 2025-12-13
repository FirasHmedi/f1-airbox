import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

interface CustomScrollbarProps {
  scrollX: Animated.Value;
  contentWidth: number;
  containerWidth: number;
}

const CustomScrollbar: React.FC<CustomScrollbarProps> = ({
  scrollX,
  contentWidth,
  containerWidth,
}) => {
  const [thumbPosition] = useState(new Animated.Value(0));

  useEffect(() => {
    if (contentWidth <= containerWidth) {
      return;
    }

    const maxScroll = contentWidth - containerWidth;
    const scrollbarTrackWidth = containerWidth - 32;
    const scrollbarThumbWidth = Math.max(
      (containerWidth / contentWidth) * scrollbarTrackWidth,
      30
    );
    const maxThumbPosition = scrollbarTrackWidth - scrollbarThumbWidth;

    const listener = scrollX.addListener(({ value }) => {
      const scrollRatio = Math.min(value / maxScroll, 1);
      thumbPosition.setValue(scrollRatio * maxThumbPosition);
    });

    return () => {
      scrollX.removeListener(listener);
    };
  }, [contentWidth, containerWidth, scrollX, thumbPosition]);

  if (contentWidth <= containerWidth) {
    return null;
  }

  const scrollbarTrackWidth = containerWidth - 32;
  const scrollbarThumbWidth = Math.max(
    (containerWidth / contentWidth) * scrollbarTrackWidth,
    30
  );

  return (
    <View style={styles.scrollbarContainer}>
      <View style={[styles.scrollbarTrack, { width: scrollbarTrackWidth }]}>
        <Animated.View
          style={[
            styles.scrollbarThumb,
            {
              width: scrollbarThumbWidth,
              transform: [{ translateX: thumbPosition }],
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  scrollbarContainer: {
    height: 6,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 2,
  },
  scrollbarTrack: {
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 1.5,
    position: 'relative',
    overflow: 'hidden',
  },
  scrollbarThumb: {
    height: 3,
    backgroundColor: '#808080',
    borderRadius: 1.5,
    position: 'absolute',
    left: 0,
  },
});

export default CustomScrollbar;

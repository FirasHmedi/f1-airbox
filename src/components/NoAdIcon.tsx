import React from 'react';
import { Image, StyleSheet } from 'react-native';

interface NoAdIconProps {
  size?: number;
  color?: string;
}

const NoAdIcon: React.FC<NoAdIconProps> = ({
  size = 24,
  color = '#FFFFFF',
}) => {
  return (
    <Image
      source={require('../assets/logos/no-ad.webp')}
      style={[styles.icon, { width: size, height: size, tintColor: color }]}
      resizeMode="contain"
    />
  );
};

const styles = StyleSheet.create({
  icon: {},
});

export default NoAdIcon;

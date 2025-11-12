import React from 'react';
import { Pressable, View, StyleSheet, ViewStyle } from 'react-native';
import { theme } from '../utils/theme';

type CardProps = {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle | ViewStyle[];
  disabled?: boolean;
};

export default function Card({ children, onPress, style, disabled }: CardProps) {
  if (onPress) {
    return (
      <Pressable
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          pressed && styles.cardPressed,
          Array.isArray(style) ? style : [style]
        ]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, Array.isArray(style) ? style : [style]]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    padding: theme.spacing(3),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    ...theme.shadow.card
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.95
  }
});






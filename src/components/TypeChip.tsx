import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { theme, typeColorMap } from '../utils/theme';

type Props = { type: string };

export default function TypeChip({ type }: Props) {
  const color = typeColorMap[type?.toLowerCase?.()] ?? theme.colors.muted;
  return (
    <View style={[styles.chip, { backgroundColor: color + '33', borderColor: color }]}> 
      <Text style={[styles.text, { color }]}>{type}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: theme.spacing(2),
    paddingVertical: theme.spacing(1),
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    marginRight: theme.spacing(1)
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize'
  }
});



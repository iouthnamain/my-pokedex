import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme, typeColorMap } from '../utils/theme';

type Props = { type: string };

/**
 * TypeChip component displays a single Pokemon type with color-coded styling.
 * Uses the type's color from the typeColorMap, or falls back to muted color if type is unknown.
 *
 * @param type - The Pokemon type name (e.g., "fire", "water")
 */
export default function TypeChip({ type }: Props) {
  // Get color for the type, falling back to muted color if type is not found in the map
  // Uses optional chaining to safely handle undefined/null type values
  const color = typeColorMap[type?.toLowerCase?.()] ?? theme.colors.muted;
  
  // Background color uses the type color with 33 hex opacity (20% opacity) for a subtle tint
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

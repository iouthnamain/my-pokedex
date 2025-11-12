import { listTypes } from '@services/db/typeDao';
import { theme } from '@utils/theme';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  selectedTypeIds: number[];
  onToggle: (typeId: number) => void;
};

/**
 * TypeChips component displays a horizontal scrollable list of Pokemon type filter chips.
 * Includes an "All" chip to clear all filters and individual type chips for filtering.
 *
 * @param selectedTypeIds - Array of currently selected type IDs
 * @param onToggle - Callback function called when a type chip is pressed
 */
export default function TypeChips({ selectedTypeIds, onToggle }: Props) {
  const [types, setTypes] = useState<{ id: number; name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setIsLoading(true);
        const t = await listTypes();
        setTypes(t);
      } catch (error) {
        console.error('[TypeChips] Failed to load types:', error);
        // Silently fail - component will just show "All" chip
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  /**
   * Handles "All" chip press - clears all selected filters by toggling each selected type off.
   * This approach ensures the parent component's toggle logic is respected.
   */
  const handleAllPress = () => {
    // Clear all by toggling each selected id off
    for (const id of selectedTypeIds) {
      onToggle(id);
    }
  };

  const isAllSelected = selectedTypeIds.length === 0;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollView}>
      <View style={styles.container}>
        {/* All filter chip - clears all type filters when pressed */}
        <TouchableOpacity
          onPress={handleAllPress}
          style={[
            styles.chip,
            isAllSelected ? styles.chipSelected : styles.chipUnselected
          ]}
        >
          <Text style={[styles.chipText, isAllSelected && styles.chipTextSelected]}>
            All
          </Text>
        </TouchableOpacity>
        {/* Individual type chips */}
        {!isLoading && types.map(t => {
          const selected = selectedTypeIds.includes(t.id);
          return (
            <TouchableOpacity
              key={t.id}
              onPress={() => onToggle(t.id)}
              style={[
                styles.chip,
                selected ? styles.chipSelected : styles.chipUnselected
              ]}
            >
              <Text style={[styles.chipText, styles.chipTextCapitalize, selected && styles.chipTextSelected]}>
                {t.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    paddingHorizontal: theme.spacing(3),
  },
  container: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: theme.spacing(2),
  },
  chip: {
    paddingHorizontal: theme.spacing(3),
    paddingVertical: theme.spacing(1.5),
    borderRadius: 16,
    borderWidth: 1,
  },
  chipSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  chipUnselected: {
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.border,
  },
  chipText: {
    color: theme.colors.text,
  },
  chipTextSelected: {
    color: '#fff',
  },
  chipTextCapitalize: {
    textTransform: 'capitalize',
  },
});

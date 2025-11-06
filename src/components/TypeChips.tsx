import React, { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { listTypes } from '@services/db/typeDao';
import { theme } from '@utils/theme';

type Props = {
  selectedTypeIds: number[];
  onToggle: (typeId: number) => void;
};

export default function TypeChips({ selectedTypeIds, onToggle }: Props) {
  const [types, setTypes] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    (async () => {
      const t = await listTypes();
      setTypes(t);
    })();
  }, []);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: theme.spacing(3) }}>
      <View style={{ flexDirection: 'row', gap: 8, paddingVertical: theme.spacing(2) }}>
        {/* All filter chip */}
        <TouchableOpacity
          onPress={() => {
            // Clear all by toggling each selected id off
            for (const id of selectedTypeIds) onToggle(id);
          }}
          style={{
            paddingHorizontal: theme.spacing(3),
            paddingVertical: theme.spacing(1.5),
            borderRadius: 16,
            backgroundColor: selectedTypeIds.length === 0 ? theme.colors.primary : theme.colors.card,
            borderWidth: 1,
            borderColor: theme.colors.border
          }}
        >
          <Text style={{ color: selectedTypeIds.length === 0 ? '#fff' : theme.colors.text }}>All</Text>
        </TouchableOpacity>
        {types.map(t => {
          const selected = selectedTypeIds.includes(t.id);
          return (
            <TouchableOpacity
              key={t.id}
              onPress={() => onToggle(t.id)}
              style={{
                paddingHorizontal: theme.spacing(3),
                paddingVertical: theme.spacing(1.5),
                borderRadius: 16,
                backgroundColor: selected ? theme.colors.primary : theme.colors.card,
                borderWidth: 1,
                borderColor: theme.colors.border
              }}
            >
              <Text style={{ textTransform: 'capitalize', color: selected ? '#fff' : theme.colors.text }}>{t.name}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}



import React, { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { listTypes } from '@services/db/typeDao';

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
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 12 }}>
      <View style={{ flexDirection: 'row', gap: 8, paddingVertical: 8 }}>
        {types.map(t => {
          const selected = selectedTypeIds.includes(t.id);
          return (
            <TouchableOpacity
              key={t.id}
              onPress={() => onToggle(t.id)}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 16,
                backgroundColor: selected ? '#ffcc00' : '#eee',
              }}
            >
              <Text style={{ textTransform: 'capitalize' }}>{t.name}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}



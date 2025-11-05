import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  id: number;
  name: string;
  imageUrl?: string | null;
  onPress: (id: number) => void;
};

export default function PokemonListItem({ id, name, imageUrl, onPress }: Props) {
  return (
    <TouchableOpacity onPress={() => onPress(id)} style={{ flexDirection: 'row', padding: 12, alignItems: 'center' }}>
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={{ width: 56, height: 56, marginRight: 12 }} />
      ) : (
        <View style={{ width: 56, height: 56, marginRight: 12, backgroundColor: '#eee' }} />
      )}
      <View>
        <Text style={{ fontSize: 16, fontWeight: '600', textTransform: 'capitalize' }}>{name}</Text>
        <Text style={{ color: '#666' }}>#{id}</Text>
      </View>
    </TouchableOpacity>
  );
}



import React from 'react';
import { Image, Text, View, StyleSheet } from 'react-native';
import Card from './Card';
import TypeChip from './TypeChip';
import { theme } from '@utils/theme';

type Props = {
  id: number;
  name: string;
  imageUrl?: string | null;
  onPress: (id: number) => void;
  types?: string[]; // optional; not all lists provide this
};

function PokemonListItem({ id, name, imageUrl, onPress, types }: Props) {
  return (
    <Card onPress={() => onPress(id)} style={styles.row}>
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]} />
      )}
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{name}</Text>
        <Text style={styles.subtitle}>#{id}</Text>
        {types && types.length > 0 ? (
          <View style={styles.typeRow}>
            {types.map(t => (
              <TypeChip key={t} type={t} />
            ))}
          </View>
        ) : null}
      </View>
    </Card>
  );
}

export default React.memo(PokemonListItem);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing(3) },
  image: { width: 56, height: 56, borderRadius: theme.radius.sm, backgroundColor: theme.colors.muted },
  imagePlaceholder: { opacity: 0.6 },
  title: { fontSize: 16, fontWeight: '700', textTransform: 'capitalize', color: theme.colors.text },
  subtitle: { color: theme.colors.subtext, marginTop: 2 },
  typeRow: { flexDirection: 'row', marginTop: theme.spacing(1) }
});



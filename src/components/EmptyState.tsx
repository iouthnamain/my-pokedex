import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../utils/theme';

type Props = {
  title?: string;
  subtitle?: string;
  emoji?: string;
};

export default function EmptyState({ title = 'Nothing here', subtitle = 'Try adjusting your search', emoji = '🔎' }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing(8)
  },
  emoji: {
    fontSize: 40,
    marginBottom: theme.spacing(2)
  },
  title: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: theme.spacing(1)
  },
  subtitle: {
    color: theme.colors.subtext,
    fontSize: 14,
    textAlign: 'center'
  }
});






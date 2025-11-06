import React, { useState, useEffect, useRef } from 'react';
import { TextInput, View, Text, Pressable, StyleSheet } from 'react-native';
import { theme } from '@utils/theme';

type Props = {
  placeholder?: string;
  value: string;
  onChange: (text: string) => void;
  debounceMs?: number;
};

const DEFAULT_DEBOUNCE_MS = 300;

export default function SearchBar({ placeholder, value, onChange, debounceMs = DEFAULT_DEBOUNCE_MS }: Props) {
  const [text, setText] = useState(value);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  useEffect(() => setText(value), [value]);
  
  useEffect(() => {
    // Cleanup timer on unmount
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);
  
  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        <Text style={styles.icon} accessibilityElementsHidden>
          🔎
        </Text>
        <TextInput
          placeholder={placeholder}
          placeholderTextColor={theme.colors.subtext}
          value={text}
          onChangeText={t => {
            setText(t);
            if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
            debounceTimerRef.current = setTimeout(() => onChange(t), debounceMs);
          }}
          style={styles.input}
          accessibilityLabel={placeholder || 'Search'}
          returnKeyType="search"
        />
        {text?.length ? (
          <Pressable
            onPress={() => {
              setText('');
              if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
              onChange('');
            }}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            style={styles.clearBtn}
          >
            <Text style={styles.clearText}>✕</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}



const styles = StyleSheet.create({
  wrapper: { padding: theme.spacing(3) },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing(3),
    paddingVertical: theme.spacing(2)
  },
  icon: { marginRight: theme.spacing(2), color: theme.colors.subtext },
  input: {
    flex: 1,
    color: theme.colors.text,
    paddingVertical: 0
  },
  clearBtn: { marginLeft: theme.spacing(2) },
  clearText: { color: theme.colors.subtext, fontSize: 16 }
});

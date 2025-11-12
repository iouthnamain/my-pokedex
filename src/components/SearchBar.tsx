import { theme } from '@utils/theme';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type Props = {
  placeholder?: string;
  value: string;
  onChange: (text: string) => void;
  debounceMs?: number;
};

export default function SearchBar({ placeholder, value, onChange }: Props) {
  const [text, setText] = useState(value);
  // const isTypingRef = useRef(false);
  // const prevValueRef = useRef(value);
  
  // Sync value prop when it changes externally (e.g., clear button or parent reset)
  // But don't sync while user is actively typing
  // useEffect(() => {
  //   if (prevValueRef.current !== value && !isTypingRef.current) {
  //     setText(value);
  //     prevValueRef.current = value;
  //   }
  // }, [value]);
  
  // const handleChangeText = (newText: string) => {
  //   isTypingRef.current = true;
  //   setText(newText);
  //   // Reset typing flag after a short delay to allow external updates
  //   setTimeout(() => {
  //     isTypingRef.current = false;
  //   }, 100);
  // };
  
  const handleSubmit = () => {
    // isTypingRef.current = false;
    onChange(text);
  };
  
  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        
        <TextInput
          placeholder={placeholder}
          placeholderTextColor={theme.colors.subtext}
          value={text}
          // onChangeText={handleChangeText}
          onSubmitEditing={handleSubmit}
          blurOnSubmit={false}
          style={styles.input}
          accessibilityLabel={placeholder || 'Search'}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
        />
        {text?.length ? (
          <Pressable
            onPress={() => {
              setText('');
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

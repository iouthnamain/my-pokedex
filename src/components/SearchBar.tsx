import React, { useState, useEffect } from 'react';
import { TextInput, View } from 'react-native';

type Props = {
  placeholder?: string;
  value: string;
  onChange: (text: string) => void;
};

export default function SearchBar({ placeholder, value, onChange }: Props) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <View style={{ padding: 12 }}>
      <TextInput
        placeholder={placeholder}
        value={text}
        onChangeText={t => {
          setText(t);
          onChange(t);
        }}
        style={{
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 8,
          paddingHorizontal: 12,
          paddingVertical: 8,
        }}
      />
    </View>
  );
}



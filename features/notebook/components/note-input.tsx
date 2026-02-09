import React from 'react';
import { View, StyleSheet, TextInput } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface NoteInputProps {
  type: 'title' | 'content';
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

/**
 * 笔记输入组件（标题或内容）
 */
export function NoteInput({ type, value, onChangeText, placeholder }: NoteInputProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const isTitle = type === 'title';

  return (
    <View style={[styles.inputContainer, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}>
      <TextInput
        style={[
          isTitle ? styles.titleInput : styles.contentInput,
          { color: isDark ? '#fff' : '#333' },
        ]}
        placeholder={placeholder || (isTitle ? '标题' : '开始记录...')}
        placeholderTextColor={isDark ? '#666' : '#999'}
        value={value}
        onChangeText={onChangeText}
        multiline={!isTitle}
        textAlignVertical={isTitle ? 'center' : 'top'}
        maxLength={isTitle ? 100 : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  inputContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: '600',
    minHeight: 40,
  },
  contentInput: {
    fontSize: 16,
    lineHeight: 24,
    minHeight: 200,
  },
});

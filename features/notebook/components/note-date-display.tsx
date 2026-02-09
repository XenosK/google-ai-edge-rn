import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface NoteDateDisplayProps {
  date: string;
}

/**
 * 笔记日期显示组件
 */
export function NoteDateDisplay({ date }: NoteDateDisplayProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={[styles.dateContainer, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}>
      <IconSymbol name="calendar" size={20} color={isDark ? '#999' : '#666'} />
      <Text style={[styles.dateText, { color: isDark ? '#fff' : '#333' }]}>
        {date || '选择日期'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    margin: 16,
    borderRadius: 12,
    gap: 8,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '500',
  },
});

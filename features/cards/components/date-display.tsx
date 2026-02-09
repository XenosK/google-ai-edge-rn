import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemedText } from '@/components/themed-text';

interface DateDisplayProps {
  date: string;
  borderBottomColor?: string;
}

/**
 * 日期显示组件
 */
export function DateDisplay({ date, borderBottomColor }: DateDisplayProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View
      style={[
        styles.dateContainer,
        { borderBottomColor: borderBottomColor || (isDark ? '#333333' : '#e0e0e0') },
      ]}>
      <ThemedText type="title" style={styles.dateText}>
        {date}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  dateContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  dateText: {
    textAlign: 'center',
  },
});

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { ThemedText } from '@/components/themed-text';

export interface ExpandableCardProps {
  title: string;
  content: string;
  isExpanded: boolean;
  onToggle: () => void;
}

/**
 * 可展开/折叠的卡片组件
 */
export function ExpandableCard({ title, content, isExpanded, onToggle }: ExpandableCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onToggle}
      style={[
        styles.expandableCard,
        {
          backgroundColor: isDark ? '#1a1a1a' : '#ffffff',
          borderColor: isDark ? '#333333' : '#e0e0e0',
        },
      ]}
    >
      <View style={styles.expandableCardHeader}>
        <ThemedText type="subtitle" style={styles.expandableCardTitle}>
          {title}
        </ThemedText>
        <MaterialIcons
          name={isExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
          size={24}
          color={isDark ? '#ffffff' : '#000000'}
        />
      </View>
      {isExpanded && (
        <View style={styles.expandableCardContent}>
          <ThemedText style={styles.expandableCardText}>{content}</ThemedText>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  expandableCard: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  expandableCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  expandableCardTitle: {
    flex: 1,
    fontSize: 16,
  },
  expandableCardContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  expandableCardText: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
  },
});

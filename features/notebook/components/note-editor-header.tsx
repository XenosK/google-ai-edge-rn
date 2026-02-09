import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface NoteEditorHeaderProps {
  isEditMode: boolean;
  onSave: () => void;
  onDelete?: () => void;
  isSaving: boolean;
}

/**
 * 笔记编辑页面头部组件
 */
export function NoteEditorHeader({ isEditMode, onSave, onDelete, isSaving }: NoteEditorHeaderProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={[styles.header, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <IconSymbol name="chevron.left" size={24} color={isDark ? '#fff' : '#333'} />
      </TouchableOpacity>
      <Text style={[styles.headerTitle, { color: isDark ? '#fff' : '#333' }]}>
        {isEditMode ? '编辑笔记' : '新建笔记'}
      </Text>
      <View style={styles.headerRight}>
        {isEditMode && onDelete && (
          <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
            <IconSymbol name="trash" size={24} color="#ff3b30" />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={onSave}
          disabled={isSaving}
          style={[styles.saveButton, { backgroundColor: '#007AFF' }]}>
          <Text style={styles.saveButtonText}>{isSaving ? '保存中...' : '保存'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deleteButton: {
    padding: 8,
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

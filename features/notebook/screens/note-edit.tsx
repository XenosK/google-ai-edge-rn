import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColor } from '@/hooks/use-theme-color';
import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoteDateDisplay } from '../components/note-date-display';
import { NoteEditorHeader } from '../components/note-editor-header';
import { NoteInput } from '../components/note-input';
import { useNoteEditor } from '../hooks/use-note-editor';

/**
 * 笔记编辑页面
 * 支持新建和编辑笔记
 */
export default function NoteEditScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const backgroundColor = useThemeColor({}, 'background');

  const {
    title,
    content,
    noteDate,
    isSaving,
    isEditMode,
    setTitle,
    setContent,
    handleSave,
    handleDelete,
  } = useNoteEditor();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
        <NoteEditorHeader
          isEditMode={isEditMode}
          onSave={handleSave}
          onDelete={handleDelete}
          isSaving={isSaving}
        />

        <ScrollView style={styles.scrollView} keyboardShouldPersistTaps="handled">
          <NoteDateDisplay date={noteDate} />
          <NoteInput type="title" value={title} onChangeText={setTitle} />
          <NoteInput type="content" value={content} onChangeText={setContent} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
});

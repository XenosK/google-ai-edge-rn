import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useNoteStorage } from './use-note-storage';

/**
 * 笔记编辑相关的 Hook
 */
export function useNoteEditor() {
  const params = useLocalSearchParams<{ id?: string; date?: string }>();
  const { loadNoteById, saveNote, deleteNote, isLoading } = useNoteStorage();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [noteDate, setNoteDate] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // 初始化：加载笔记或设置日期
  useEffect(() => {
    const initialize = async () => {
      if (params.id) {
        const note = await loadNoteById(params.id);
        if (note) {
          setTitle(note.title);
          setContent(note.content);
          setNoteDate(note.date);
        }
      } else if (params.date) {
        setNoteDate(params.date);
      } else {
        setNoteDate(new Date().toISOString().split('T')[0]);
      }
    };

    initialize();
  }, [params.id, params.date, loadNoteById]);

  /**
   * 保存笔记
   */
  const handleSave = async () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert('提示', '请输入标题或内容');
      return;
    }

    setIsSaving(true);
    const success = await saveNote({
      id: params.id,
      date: noteDate,
      title,
      content,
    });

    if (success) {
      router.back();
    }
    setIsSaving(false);
  };

  /**
   * 删除笔记
   */
  const handleDelete = () => {
    if (!params.id) return;

    Alert.alert('删除笔记', '确定要删除这条笔记吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: async () => {
          const success = await deleteNote(params.id!);
          if (success) {
            router.back();
          }
        },
      },
    ]);
  };

  return {
    title,
    content,
    noteDate,
    isSaving: isSaving || isLoading,
    isEditMode: !!params.id,
    setTitle,
    setContent,
    handleSave,
    handleDelete,
  };
}

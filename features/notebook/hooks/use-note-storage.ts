import { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { Note, NOTE_STORAGE_KEY } from '../types/note';

/**
 * 笔记存储相关的 Hook
 */
export function useNoteStorage() {
  const [isLoading, setIsLoading] = useState(false);

  /**
   * 加载所有笔记
   */
  const loadNotes = useCallback(async (): Promise<Note[]> => {
    try {
      const stored = await AsyncStorage.getItem(NOTE_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('加载笔记失败:', error);
      Alert.alert('错误', '加载笔记失败');
      return [];
    }
  }, []);

  /**
   * 根据 ID 加载单个笔记
   */
  const loadNoteById = useCallback(async (id: string): Promise<Note | null> => {
    try {
      const notes = await loadNotes();
      return notes.find((note) => note.id === id) || null;
    } catch (error) {
      console.error('加载笔记失败:', error);
      Alert.alert('错误', '加载笔记失败');
      return null;
    }
  }, [loadNotes]);

  /**
   * 保存笔记（新建或更新）
   */
  const saveNote = useCallback(async (note: Partial<Note> & { id?: string }): Promise<boolean> => {
    setIsLoading(true);
    try {
      const notes = await loadNotes();
      const now = Date.now();
      const dateStr = note.date || new Date().toISOString().split('T')[0];

      let updatedNotes: Note[];

      if (note.id) {
        // 更新现有笔记
        updatedNotes = notes.map((n) =>
          n.id === note.id
            ? {
                ...n,
                title: note.title?.trim() || n.title,
                content: note.content?.trim() || n.content,
                updatedAt: now,
              }
            : n
        );
      } else {
        // 创建新笔记
        const newNote: Note = {
          id: `note_${now}_${Math.random().toString(36).substr(2, 9)}`,
          date: dateStr,
          title: note.title?.trim() || '',
          content: note.content?.trim() || '',
          createdAt: now,
          updatedAt: now,
        };
        updatedNotes = [...notes, newNote];
      }

      await AsyncStorage.setItem(NOTE_STORAGE_KEY, JSON.stringify(updatedNotes));
      return true;
    } catch (error) {
      console.error('保存笔记失败:', error);
      Alert.alert('错误', '保存笔记失败');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadNotes]);

  /**
   * 删除笔记
   */
  const deleteNote = useCallback(async (id: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const notes = await loadNotes();
      const filtered = notes.filter((note) => note.id !== id);
      await AsyncStorage.setItem(NOTE_STORAGE_KEY, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('删除笔记失败:', error);
      Alert.alert('错误', '删除笔记失败');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadNotes]);

  return {
    isLoading,
    loadNotes,
    loadNoteById,
    saveNote,
    deleteNote,
  };
}

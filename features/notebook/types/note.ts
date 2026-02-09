/**
 * 笔记相关的类型定义
 */

export interface Note {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

export const NOTE_STORAGE_KEY = '@calendar_notes';

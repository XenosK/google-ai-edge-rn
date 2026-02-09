import { IconSymbol } from '@/components/ui/icon-symbol';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNoteStorage } from '../hooks/use-note-storage';
import { Note } from '../types/note';

export default function CalendarNotebookScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { loadNotes, saveNote, deleteNote } = useNoteStorage();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [notes, setNotes] = useState<Note[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const [searchText, setSearchText] = useState('');

  // 加载笔记
  useEffect(() => {
    loadNotesData();
  }, []);

  // 过滤笔记
  useEffect(() => {
    filterNotes();
  }, [selectedDate, notes, searchText]);

  const loadNotesData = async () => {
    const loadedNotes = await loadNotes();
    setNotes(loadedNotes);
  };

  const filterNotes = () => {
    const dateStr = formatDate(selectedDate);
    let filtered = notes.filter((note) => note.date === dateStr);

    if (searchText.trim()) {
      filtered = filtered.filter(
        (note) =>
          note.title.toLowerCase().includes(searchText.toLowerCase()) ||
          note.content.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    // 按更新时间排序
    filtered.sort((a, b) => b.updatedAt - a.updatedAt);
    setFilteredNotes(filtered);
  };

  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek };
  };

  const changeMonth = (direction: 'prev' | 'next') => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const getNotesCountForDate = (date: Date): number => {
    const dateStr = formatDate(date);
    return notes.filter((note) => note.date === dateStr).length;
  };

  const isToday = (date: Date): boolean => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isSelected = (date: Date): boolean => {
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  };

  const handleDeleteNote = async (noteId: string) => {
    Alert.alert('删除笔记', '确定要删除这条笔记吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: async () => {
          const success = await deleteNote(noteId);
          if (success) {
            loadNotesData();
          }
        },
      },
    ]);
  };

  const renderCalendar = () => {
    const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
    const days: (Date | null)[] = [];

    // 填充空白
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // 填充日期
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return (
      <View style={[styles.calendarContainer, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}>
        {/* 月份导航 */}
        <View style={styles.monthHeader}>
          <TouchableOpacity onPress={() => changeMonth('prev')} style={styles.monthButton}>
            <IconSymbol name="chevron.left" size={24} color={isDark ? '#fff' : '#333'} />
          </TouchableOpacity>
          <Text style={[styles.monthText, { color: isDark ? '#fff' : '#333' }]}>
            {year}年 {month + 1}月
          </Text>
          <TouchableOpacity onPress={() => changeMonth('next')} style={styles.monthButton}>
            <IconSymbol name="chevron.right" size={24} color={isDark ? '#fff' : '#333'} />
          </TouchableOpacity>
        </View>

        {/* 星期标题 */}
        <View style={styles.weekDaysRow}>
          {weekDays.map((day, index) => (
            <View key={index} style={styles.weekDayCell}>
              <Text style={[styles.weekDayText, { color: isDark ? '#999' : '#666' }]}>{day}</Text>
            </View>
          ))}
        </View>

        {/* 日期网格 */}
        <View style={styles.daysGrid}>
          {days.map((date, index) => {
            if (!date) {
              return <View key={index} style={styles.dayCell} />;
            }

            const notesCount = getNotesCountForDate(date);
            const isTodayDate = isToday(date);
            const isSelectedDate = isSelected(date);

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dayCell,
                  isTodayDate && styles.todayCell,
                  isSelectedDate && [styles.selectedCell, { backgroundColor: '#007AFF' }],
                ]}
                onPress={() => setSelectedDate(date)}>
                <Text
                  style={[
                    styles.dayText,
                    { color: isDark ? '#fff' : '#333' },
                    isTodayDate && styles.todayText,
                    isSelectedDate && styles.selectedText,
                  ]}>
                  {date.getDate()}
                </Text>
                {notesCount > 0 && (
                  <View
                    style={[
                      styles.notesIndicator,
                      { backgroundColor: isSelectedDate ? '#fff' : '#007AFF' },
                    ]}>
                    <Text
                      style={[
                        styles.notesIndicatorText,
                        { color: isSelectedDate ? '#007AFF' : '#fff' },
                      ]}>
                      {notesCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* 今天按钮 */}
        <TouchableOpacity onPress={goToToday} style={styles.todayButton}>
          <Text style={[styles.todayButtonText, { color: '#007AFF' }]}>今天</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderNotes = () => {
    if (filteredNotes.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <IconSymbol name="note.text" size={48} color={isDark ? '#666' : '#999'} />
          <Text style={[styles.emptyText, { color: isDark ? '#666' : '#999' }]}>
            {searchText ? '没有找到匹配的笔记' : '这一天还没有笔记'}
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.notesContainer}>
        {filteredNotes.map((note) => (
          <TouchableOpacity
            key={note.id}
            style={[styles.noteCard, { backgroundColor: isDark ? '#2a2a2a' : '#f5f5f5' }]}
            onPress={() => router.push(`/notebook/edit?id=${note.id}`)}>
            <View style={styles.noteHeader}>
              <Text style={[styles.noteTitle, { color: isDark ? '#fff' : '#333' }]} numberOfLines={1}>
                {note.title || '无标题'}
              </Text>
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  handleDeleteNote(note.id);
                }}
                style={styles.deleteButton}>
                <IconSymbol name="trash" size={20} color="#ff3b30" />
              </TouchableOpacity>
            </View>
            <Text style={[styles.noteContent, { color: isDark ? '#ccc' : '#666' }]} numberOfLines={3}>
              {note.content}
            </Text>
            <Text style={[styles.noteTime, { color: isDark ? '#666' : '#999' }]}>
              {new Date(note.updatedAt).toLocaleString('zh-CN')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? '#000' : '#f0f0f0' }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: isDark ? '#fff' : '#333' }]}>日历记事本</Text>
        <TouchableOpacity
          onPress={() => router.push(`/notebook/edit?date=${formatDate(selectedDate)}`)}
          style={[styles.addButton, { backgroundColor: '#007AFF' }]}>
          <IconSymbol name="plus" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* 搜索框 */}
      <View style={[styles.searchContainer, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}>
        <IconSymbol name="magnifyingglass" size={20} color={isDark ? '#999' : '#666'} />
        <TextInput
          style={[styles.searchInput, { color: isDark ? '#fff' : '#333' }]}
          placeholder="搜索笔记..."
          placeholderTextColor={isDark ? '#666' : '#999'}
          value={searchText}
          onChangeText={setSearchText}
        />
        {searchText.length > 0 && (
          <TouchableOpacity onPress={() => setSearchText('')}>
            <IconSymbol name="xmark.circle.fill" size={20} color={isDark ? '#999' : '#666'} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderCalendar()}
        <View style={styles.notesSection}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#333' }]}>
            {formatDate(selectedDate)} 的笔记 ({filteredNotes.length})
          </Text>
          {renderNotes()}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  calendarContainer: {
    marginHorizontal: 20,
    marginBottom: 24,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  monthButton: {
    padding: 8,
  },
  monthText: {
    fontSize: 20,
    fontWeight: '600',
  },
  weekDaysRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekDayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  weekDayText: {
    fontSize: 14,
    fontWeight: '500',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  todayCell: {
    borderRadius: 8,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
  },
  selectedCell: {
    borderRadius: 8,
  },
  dayText: {
    fontSize: 16,
    fontWeight: '500',
  },
  todayText: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
  selectedText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  notesIndicator: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  notesIndicatorText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  todayButton: {
    marginTop: 16,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  todayButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  notesSection: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  notesContainer: {
    gap: 12,
  },
  noteCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  noteTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    marginRight: 8,
  },
  deleteButton: {
    padding: 4,
  },
  noteContent: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  noteTime: {
    fontSize: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
  },
});

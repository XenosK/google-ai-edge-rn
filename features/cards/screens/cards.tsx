import React from 'react';
import { View, StyleSheet, ScrollView, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';

import { ExpandableCard } from '../components/expandable-card';
import { DateDisplay } from '../components/date-display';
import { InfoCard } from '../components/info-card';
import { useCards } from '../hooks/use-cards';
import { ExpandableCardData, InfoCardData } from '../types/card';

/**
 * 卡片页面
 */
export default function CardsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const backgroundColor = useThemeColor({}, 'background');
  const { expandedCards, toggleCard, getCurrentDateString } = useCards();

  const dateString = getCurrentDateString();

  const expandableCardsData: ExpandableCardData[] = [
    {
      title: '卡片 1',
      content: '这是第一个下拉卡片的内容。你可以在这里放置任何信息，包括文本、图片或其他组件。',
    },
    {
      title: '卡片 2',
      content: '这是第二个下拉卡片的内容。支持展开和折叠功能，提供更好的用户体验。',
    },
    {
      title: '卡片 3',
      content: '这是第三个下拉卡片的内容。每个卡片都可以独立展开或折叠，互不影响。',
    },
  ];

  const infoCardsData: InfoCardData[] = [
    {
      icon: 'star.fill',
      title: '卡片 1',
      description: '这是第一个卡片的内容描述',
    },
    {
      icon: 'heart.fill',
      title: '卡片 2',
      description: '这是第二个卡片的内容描述',
    },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }]} edges={['top']}>
      <ThemedView style={styles.content}>
        <DateDisplay date={dateString} />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {/* 中间两个卡片 */}
          <View style={styles.cardsRow}>
            {infoCardsData.map((card, index) => (
              <InfoCard key={index} {...card} />
            ))}
          </View>

          {/* 下拉卡片区域 */}
          <View style={styles.expandableSection}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              下拉卡片
            </ThemedText>
            {expandableCardsData.map((card, index) => (
              <ExpandableCard
                key={index}
                title={card.title}
                content={card.content}
                isExpanded={expandedCards[index] || false}
                onToggle={() => toggleCard(index)}
              />
            ))}
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  cardsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  expandableSection: {
    marginTop: 8,
  },
  sectionTitle: {
    marginBottom: 16,
    fontSize: 18,
  },
});

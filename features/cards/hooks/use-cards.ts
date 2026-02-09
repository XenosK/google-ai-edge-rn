import { useState, useCallback } from 'react';

/**
 * 卡片页面相关的 Hook
 */
export function useCards() {
  const [expandedCards, setExpandedCards] = useState<Record<number, boolean>>({});

  /**
   * 切换卡片展开/折叠状态
   */
  const toggleCard = useCallback((index: number) => {
    setExpandedCards((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  }, []);

  /**
   * 获取当前日期字符串
   */
  const getCurrentDateString = useCallback(() => {
    return new Date().toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    });
  }, []);

  return {
    expandedCards,
    toggleCard,
    getCurrentDateString,
  };
}

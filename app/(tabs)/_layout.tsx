import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CustomTabButton } from '@/components/custom-tab-button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';

const TAB_BAR_CONTENT_HEIGHT = 56;
const TAB_BAR_VERTICAL_PADDING = 8;

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();

  // 底部安全区：刘海屏/横条至少留出空间，避免 tab 被遮挡
  const bottomInset = Math.max(insets.bottom, 10);
  const tabBarHeight =
    TAB_BAR_CONTENT_HEIGHT + TAB_BAR_VERTICAL_PADDING * 2 + bottomInset;

  return (
    <Tabs
      screenOptions={{
        sceneContainerStyle: {
          backgroundColor: isDark ? '#050506' : '#f5f5f5',
        },
        tabBarActiveTintColor: isDark ? '#ffffff' : '#111111',
        tabBarInactiveTintColor: isDark ? '#9BA1A6' : '#687076',
        headerShown: false,
        tabBarShowLabel: true,
        tabBarButton: CustomTabButton,
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: isDark ? 'rgba(22,22,24,0.9)' : 'rgba(255,255,255,0.9)',
          borderTopWidth: 0,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: isDark ? '#333333' : 'rgba(15,23,42,0.08)',
          elevation: 0,
          height: tabBarHeight,
          paddingBottom: bottomInset,
          paddingTop: TAB_BAR_VERTICAL_PADDING,
          paddingHorizontal: 16,
          marginHorizontal: 16,
          marginBottom: 0,
          borderRadius: 25,
          left: 16,
          right: 16,
          bottom: 0,
          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
            },
            android: {
              elevation: 8,
            },
          }),
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        tabBarIconStyle: {
          marginBottom: 2,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: '首页',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol 
              size={24} 
              name={focused ? "house.fill" : "house"} 
              color={color} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="notebook"
        options={{
          title: '记事本',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol 
              size={24} 
              name={focused ? "book.closed.fill" : "book.closed"} 
              color={color} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="reactbitsdemo"
        options={{
          title: '特效',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol 
              size={24} 
              name={focused ? "sparkles" : "sparkles"} 
              color={color} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="cards"
        options={{
          title: '卡片',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol 
              size={24} 
              name={focused ? "rectangle.stack.fill" : "rectangle.stack"} 
              color={color} 
            />
          ),
        }}
      />
    </Tabs>
  );
}

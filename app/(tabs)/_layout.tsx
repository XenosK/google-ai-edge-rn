import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';

import { CustomTabButton } from '@/components/custom-tab-button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#1a1a1a', // 选中状态深色
        tabBarInactiveTintColor: '#666666', // 未选中状态深灰色
        headerShown: false,
        tabBarShowLabel: true, // 显示标签
        tabBarButton: CustomTabButton,
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          elevation: 0,
          height: 70,
          paddingBottom: Platform.OS === 'ios' ? 20 : 10,
          paddingTop: 10,
          paddingHorizontal: 20,
          marginBottom: 20,
          marginHorizontal: 16,
          borderRadius: 25,
          // 使用半透明背景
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
          }
        ),
        },
        tabBarBackground: () => (
          <BlurView
            intensity={80}
            tint={isDark ? 'dark' : 'light'}
            style={[
              StyleSheet.absoluteFillObject,
              {
                borderRadius: 25,
                overflow: 'hidden',
              },
            ]}
          />
        ),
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

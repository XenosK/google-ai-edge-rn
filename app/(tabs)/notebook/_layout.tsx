import { Stack } from 'expo-router';
import React from 'react';

/**
 * 笔记功能路由布局
 * 配置 edit 页面为 modal 展示
 */
export default function NotebookLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="edit"
        options={{
          presentation: 'modal',
          headerShown: false,
        }}
      />
    </Stack>
  );
}

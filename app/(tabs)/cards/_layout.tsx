import { Stack } from 'expo-router';
import React from 'react';

/**
 * 卡片页路由布局
 */
export default function CardsLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}

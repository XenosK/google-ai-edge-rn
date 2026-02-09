import { Stack } from 'expo-router';
import React from 'react';

/**
 * 首页路由布局
 */
export default function IndexLayout() {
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

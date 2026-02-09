import { Stack } from 'expo-router';
import React from 'react';

/**
 * Glass 演示页路由布局
 */
export default function ReactBitsDemoLayout() {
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

import React from 'react';
import { StyleSheet } from 'react-native';
import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';

import { HapticTab } from '@/components/haptic-tab';

/**
 * 自定义 Tab Button 组件，为选中状态添加圆角矩形背景
 */
export function CustomTabButton(props: BottomTabBarButtonProps) {
  const { children, style, ...otherProps } = props;
  const isFocused = otherProps.accessibilityState?.selected ?? false;

  return (
    <HapticTab
      {...otherProps}
      style={[
        style,
        isFocused && styles.activeTabButton,
      ]}>
      {children}
    </HapticTab>
  );
}

const styles = StyleSheet.create({
  activeTabButton: {
    backgroundColor: 'rgba(0, 122, 255, 0.2)', // 半透明蓝色背景
    borderRadius: 12,
    marginHorizontal: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
});

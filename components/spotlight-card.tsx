import React, { useRef, useState, useMemo } from 'react';
import { View, StyleSheet, Animated, LayoutChangeEvent, PanResponder } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface Position {
  x: number;
  y: number;
}

interface SpotlightCardProps {
  children: React.ReactNode;
  style?: object;
  spotlightColor?: string;
}

/**
 * SpotlightCard 组件
 * 在触摸位置显示聚光灯效果
 */
export function SpotlightCard({
  children,
  style,
  spotlightColor = 'rgba(255, 255, 255, 0.25)',
}: SpotlightCardProps) {
  const [cardSize, setCardSize] = useState({ width: 0, height: 0 });
  const opacity = useRef(new Animated.Value(0)).current;
  const xPosition = useRef(new Animated.Value(0.5)).current;
  const yPosition = useRef(new Animated.Value(0.5)).current;

  const cardRef = useRef<View>(null);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          if (cardSize.width === 0 || cardSize.height === 0) return;

          const x = Math.max(0, Math.min(1, locationX / cardSize.width));
          const y = Math.max(0, Math.min(1, locationY / cardSize.height));

          // 立即更新位置
          xPosition.setValue(x);
          yPosition.setValue(y);

          // 显示聚光灯
          Animated.timing(opacity, {
            toValue: 0.6,
            duration: 200,
            useNativeDriver: true,
          }).start();
        },
        onPanResponderMove: (evt, gestureState) => {
          if (cardSize.width === 0 || cardSize.height === 0) return;

          // 使用 locationX 和 locationY（相对于 View 的坐标）
          const { locationX, locationY } = evt.nativeEvent;
          const x = Math.max(0, Math.min(1, locationX / cardSize.width));
          const y = Math.max(0, Math.min(1, locationY / cardSize.height));

          // 更新位置（不使用动画，立即更新）
          xPosition.setValue(x);
          yPosition.setValue(y);
        },
        onPanResponderRelease: () => {
          // 隐藏聚光灯
          Animated.timing(opacity, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }).start();
        },
        onPanResponderTerminate: () => {
          // 隐藏聚光灯
          Animated.timing(opacity, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }).start();
        },
      }),
    [cardSize.width, cardSize.height, opacity, xPosition, yPosition]
  );

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setCardSize({ width, height });
    }
  };

  // 计算聚光灯的大小（使用卡片对角线长度）
  const spotlightSize = cardSize.width > 0 && cardSize.height > 0
    ? Math.sqrt(cardSize.width ** 2 + cardSize.height ** 2) * 1.2
    : 200;

  // 提取颜色值
  const getColorValues = (color: string) => {
    const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (match) {
      return {
        r: parseInt(match[1]),
        g: parseInt(match[2]),
        b: parseInt(match[3]),
        a: match[4] ? parseFloat(match[4]) : 1,
      };
    }
    return { r: 255, g: 255, b: 255, a: 0.25 };
  };

  const colorValues = getColorValues(spotlightColor);
  const centerColor = `rgba(${colorValues.r}, ${colorValues.g}, ${colorValues.b}, ${colorValues.a})`;
  const midColor = `rgba(${colorValues.r}, ${colorValues.g}, ${colorValues.b}, ${colorValues.a * 0.3})`;
  const edgeColor = 'transparent';

  return (
    <View
      ref={cardRef}
      style={[styles.card, style]}
      onLayout={handleLayout}
      {...panResponder.panHandlers}>
      {/* 聚光灯层 - 使用多层渐变模拟径向渐变效果 */}
      {cardSize.width > 0 && cardSize.height > 0 && (
        <Animated.View
          style={[
            styles.spotlightContainer,
            {
              width: spotlightSize,
              height: spotlightSize,
              // 使用 transform 代替 left/top，兼容 useNativeDriver
              transform: [
                {
                  translateX: xPosition.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, cardSize.width - spotlightSize],
                  }),
                },
                {
                  translateY: yPosition.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, cardSize.height - spotlightSize],
                  }),
                },
              ],
              opacity: opacity,
            },
          ]}>
          {/* 径向渐变效果 - 使用多层渐变模拟 */}
          <LinearGradient
            colors={[centerColor, midColor, edgeColor]}
            style={StyleSheet.absoluteFill}
            start={{ x: 0.3, y: 0.3 }}
            end={{ x: 1, y: 1 }}
          />
        </Animated.View>
      )}
      {/* 内容层 */}
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'relative',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#222',
    backgroundColor: '#111',
    padding: 32,
    overflow: 'hidden',
  },
  spotlightContainer: {
    position: 'absolute',
    borderRadius: 9999,
    overflow: 'hidden',
  },
  content: {
    position: 'relative',
    zIndex: 1,
  },
});

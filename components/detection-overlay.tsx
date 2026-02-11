import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Detection, ImageScale } from '@/types/detection';

interface DetectionOverlayProps {
  detections: Detection[];
  imageScale: ImageScale;
  confidenceThreshold: number;
}

/**
 * 检测结果覆盖层组件
 * 在图片上绘制检测框和标签
 */
export function DetectionOverlay({
  detections,
  imageScale,
  confidenceThreshold,
}: DetectionOverlayProps) {
  if (detections.length === 0 || imageScale.imageDisplayWidth === 0) {
    return null;
  }

  const thresholdValue = Math.max(0, Math.min(100, confidenceThreshold)) / 100;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {detections
        .filter((det) => det.confidence >= thresholdValue)
        .map((det, index) => {
          // 将原始图片坐标转换为显示坐标
          const x1 = det.x1 * imageScale.scaleX + (imageScale.offsetX || 0);
          const y1 = det.y1 * imageScale.scaleY + (imageScale.offsetY || 0);
          const x2 = det.x2 * imageScale.scaleX + (imageScale.offsetX || 0);
          const y2 = det.y2 * imageScale.scaleY + (imageScale.offsetY || 0);
          const width = x2 - x1;
          const height = y2 - y1;

          return (
            <View key={index}>
              <View
                style={[
                  styles.boundingBox,
                  {
                    position: 'absolute',
                    left: x1,
                    top: y1,
                    width: width,
                    height: height,
                  },
                ]}
              />
              <View
                style={[
                  styles.labelContainer,
                  {
                    position: 'absolute',
                    left: x1,
                    top: Math.max(0, y1 - 20),
                  },
                ]}>
                <Text style={styles.labelText}>
                  {det.className} {(det.confidence * 100).toFixed(1)}%
                </Text>
              </View>
            </View>
          );
        })}
    </View>
  );
}

const styles = StyleSheet.create({
  boundingBox: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#00ff00',
    backgroundColor: 'transparent',
  },
  labelContainer: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 255, 0, 0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  labelText: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

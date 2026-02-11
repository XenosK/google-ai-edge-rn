import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Detection } from '@/types/detection';

interface DetectionResultsProps {
  detections: Detection[];
}

/**
 * 检测结果列表组件
 */
export function DetectionResults({ detections }: DetectionResultsProps) {
  if (detections.length === 0) {
    return null;
  }

  return (
    <View style={styles.resultsContainer}>
      <Text style={styles.resultsTitle}>检测结果 ({detections.length})</Text>
      {detections.map((det, index) => (
        <View key={index} style={styles.resultItem}>
          <Text style={styles.resultText}>
            {index + 1}. {det.className} - {(det.confidence * 100).toFixed(1)}%
          </Text>
          <Text style={styles.resultCoords}>
            位置: ({Math.round(det.x1)}, {Math.round(det.y1)}) - ({Math.round(det.x2)}, {Math.round(det.y2)})
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  resultsContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  resultItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  resultText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  resultCoords: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
});

import { Image } from 'expo-image';
import * as React from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import { DetectionOverlay } from '@/components/detection-overlay';
import { DetectionResults } from '@/components/detection-results';
import { ImagePickerButtons } from '@/components/image-picker-buttons';
import { useImagePicker } from '@/hooks/use-image-picker';
import { useImageScale } from '@/hooks/use-image-scale';
import { useTFLiteModel } from '@/hooks/use-tflite-model';
import type { Detection } from '@/types/detection';
import { readImagePixels } from '@/utils/image-processor';
import { postprocess } from '@/utils/yolo-postprocess';

/**
 * Glass 演示页面
 * YOLO 目标检测功能演示
 */
export default function GlassScreen(): React.ReactNode {
  const [processingImage, setProcessingImage] = React.useState(false);
  const [detections, setDetections] = React.useState<Detection[]>([]);
  const [confidenceThreshold, setConfidenceThreshold] = React.useState<string>('25');

  // 加载模型
  const { model, isLoading, isLoaded, isError, error } = useTFLiteModel(
    require('@/assets/models/yolo11n_float32.tflite')
  );

  // 图像选择器
  const { selectedImage, imageInfo, pickImageFromGallery, takePhoto, clearImage } =
    useImagePicker();

  // 图像缩放计算
  const { imageScale, handleLayout, handleImageLoad } = useImageScale(imageInfo, selectedImage);

  React.useEffect(() => {
    if (model) {
      console.log('Model loaded!');
      console.log('Inputs:', model.inputs);
      console.log('Outputs:', model.outputs);
    }
  }, [model]);

  /**
   * 处理图片并进行检测
   */
  const processImage = async () => {
    if (!imageInfo) {
      Alert.alert('提示', '请先选择一张图片');
      return;
    }

    if (!model) {
      Alert.alert('错误', '模型尚未加载完成');
      return;
    }

    setProcessingImage(true);
    setDetections([]);

    try {
      console.log('开始处理图片...');

      // 1. 读取像素数据
      console.log('读取像素数据...');
      const pixelData = await readImagePixels(
        imageInfo.path,
        imageInfo.width,
        imageInfo.height
      );

      // 2. 准备模型输入 (形状: [1, 640, 640, 3])
      const inputShape = [1, 640, 640, 3];
      console.log('运行模型推理...');
      console.log('输入数据形状:', inputShape);
      console.log('输入数据长度:', pixelData.length, '(对应 1 * 640 * 640 * 3)');

      // 3. 运行模型推理
      const outputs = await model.run([pixelData]);
      console.log('模型推理完成');
      console.log('输出数量:', outputs.length);

      // 4. 后处理
      console.log('后处理检测结果...');
      const outputData = outputs[0];

      // 转换输出数据格式
      let processedOutput: number[];
      if (
        outputData instanceof Float32Array ||
        outputData instanceof Uint8Array ||
        outputData instanceof Int8Array ||
        outputData instanceof Int16Array ||
        outputData instanceof Int32Array ||
        outputData instanceof Uint16Array ||
        outputData instanceof Uint32Array
      ) {
        processedOutput = Array.from(outputData);
      } else if (Array.isArray(outputData)) {
        processedOutput = outputData as number[];
      } else {
        processedOutput = Array.from(outputData as ArrayLike<number>);
      }

      // 将百分比阈值转换为 0-1 范围
      const thresholdPercent = parseFloat(confidenceThreshold) || 25;
      const thresholdValue = Math.max(0, Math.min(100, thresholdPercent)) / 100;

      const detected = postprocess(
        processedOutput,
        imageInfo.width,
        imageInfo.height,
        thresholdValue
      );

      console.log(
        `检测到 ${detected.length} 个目标 (置信度阈值: ${(thresholdValue * 100).toFixed(1)}%)`
      );
      setDetections(detected);

      Alert.alert('成功', `检测完成！\n检测到 ${detected.length} 个目标`);
    } catch (error: any) {
      console.error('处理失败:', error);
      Alert.alert('错误', `处理图片失败: ${error.message}`);
    } finally {
      setProcessingImage(false);
    }
  };

  // 清除检测结果当图片改变时
  React.useEffect(() => {
    if (selectedImage) {
      setDetections([]);
    }
  }, [selectedImage]);

  return (
    <View style={styles.container}>
      {/* 标题 */}
      <View style={styles.header}>
        <Text style={styles.title}>YOLO 目标检测</Text>
      </View>

      {/* 置信度阈值输入框 */}
      <View style={styles.thresholdContainer}>
        <Text style={styles.thresholdLabel}>置信度阈值 (%):</Text>
        <TextInput
          style={styles.thresholdInput}
          value={confidenceThreshold}
          onChangeText={setConfidenceThreshold}
          placeholder="25"
          keyboardType="numeric"
          editable={!processingImage}
          maxLength={3}
        />
        <Text style={styles.thresholdHint}>范围: 0-100</Text>
      </View>

      {/* 图像选择按钮 */}
      <ImagePickerButtons
        onPickFromGallery={pickImageFromGallery}
        onTakePhoto={takePhoto}
        disabled={processingImage || !isLoaded}
      />

      {/* 开始检测按钮 */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.processButton]}
          onPress={processImage}
          disabled={processingImage || !imageInfo || !isLoaded}>
          <Text style={styles.buttonText}>开始检测</Text>
        </TouchableOpacity>
      </View>

      {/* 模型状态 */}
      {isLoading && (
        <View style={styles.statusContainer}>
          <ActivityIndicator size="small" color="#007AFF" />
          <Text style={styles.statusText}>模型加载中...</Text>
        </View>
      )}

      {isError && (
        <View style={styles.statusContainer}>
          <Text style={styles.errorText}>模型加载失败: {error?.message}</Text>
        </View>
      )}

      {/* 图片和检测结果 */}
      {selectedImage && imageInfo && (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}>
          <View style={styles.imageContainer}>
            <View
              style={styles.imageWrapper}
              onLayout={(e) => {
                const { width, height } = e.nativeEvent.layout;
                handleLayout(width, height);
              }}>
              <Image
                source={{ uri: selectedImage }}
                style={styles.image}
                contentFit="contain"
                onLoad={(e) => {
                  const { width, height } = e.source;
                  handleImageLoad(width, height);
                }}
              />

              {/* 检测结果覆盖层 */}
              <DetectionOverlay
                detections={detections}
                imageScale={imageScale}
                confidenceThreshold={parseFloat(confidenceThreshold) || 25}
              />
            </View>
          </View>

          {/* 检测结果列表 */}
          <DetectionResults detections={detections} />
        </ScrollView>
      )}

      {/* 处理中指示器 */}
      {processingImage && (
        <View style={styles.processingOverlay}>
          <ActivityIndicator size="large" color="white" />
          <Text style={styles.processingText}>处理图片中...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 60,
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  thresholdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    gap: 12,
  },
  thresholdLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  thresholdInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d0d0d0',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: '#fff',
    minWidth: 80,
    maxWidth: 100,
  },
  thresholdHint: {
    fontSize: 12,
    color: '#999',
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    flexWrap: 'wrap',
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  processButton: {
    backgroundColor: '#FF9500',
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#666',
  },
  errorText: {
    fontSize: 14,
    color: '#ff3b30',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  imageContainer: {
    backgroundColor: '#000',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageWrapper: {
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    aspectRatio: 1,
  },
  processingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  processingText: {
    color: 'white',
    marginTop: 16,
    fontSize: 16,
  },
});

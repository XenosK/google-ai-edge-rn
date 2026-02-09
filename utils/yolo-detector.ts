import { Interpreter } from 'react-native-fast-tflite';

export interface Detection {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  confidence: number;
  classId: number;
  className: string;
}

export interface YOLODetectorConfig {
  confThreshold?: number;
  iouThreshold?: number;
  inputWidth?: number;
  inputHeight?: number;
}

// COCO 类别名称（YOLO11 使用 COCO 数据集）
const COCO_CLASS_NAMES = [
  'person', 'bicycle', 'car', 'motorcycle', 'airplane', 'bus', 'train', 'truck', 'boat',
  'traffic light', 'fire hydrant', 'stop sign', 'parking meter', 'bench', 'bird', 'cat',
  'dog', 'horse', 'sheep', 'cow', 'elephant', 'bear', 'zebra', 'giraffe', 'backpack',
  'umbrella', 'handbag', 'tie', 'suitcase', 'frisbee', 'skis', 'snowboard', 'sports ball',
  'kite', 'baseball bat', 'baseball glove', 'skateboard', 'surfboard', 'tennis racket',
  'bottle', 'wine glass', 'cup', 'fork', 'knife', 'spoon', 'bowl', 'banana', 'apple',
  'sandwich', 'orange', 'broccoli', 'carrot', 'hot dog', 'pizza', 'donut', 'cake', 'chair',
  'couch', 'potted plant', 'bed', 'dining table', 'toilet', 'tv', 'laptop', 'mouse',
  'remote', 'keyboard', 'cell phone', 'microwave', 'oven', 'toaster', 'sink', 'refrigerator',
  'book', 'clock', 'vase', 'scissors', 'teddy bear', 'hair drier', 'toothbrush',
];

export class YOLODetector {
  private interpreter: Interpreter | null = null;
  private confThreshold: number;
  private iouThreshold: number;
  private inputWidth: number;
  private inputHeight: number;

  constructor(config: YOLODetectorConfig = {}) {
    this.confThreshold = config.confThreshold ?? 0.25;
    this.iouThreshold = config.iouThreshold ?? 0.45;
    this.inputWidth = config.inputWidth ?? 640;
    this.inputHeight = config.inputHeight ?? 640;
  }

  async loadModel(modelPath: number): Promise<void> {
    try {
      // Interpreter.load 接受 require() 返回的资源 ID
      this.interpreter = new Interpreter(modelPath);
      console.log('YOLO model loaded successfully');
    } catch (error) {
      console.error('Failed to load YOLO model:', error);
      throw error;
    }
  }

  preprocessImage(
    imageData: Uint8Array,
    imageWidth: number,
    imageHeight: number
  ): Float32Array {
    // 将图像数据转换为 RGB 格式并调整大小
    // 注意：这里假设 imageData 是 RGBA 格式
    const inputSize = this.inputWidth * this.inputHeight * 3;
    const inputData = new Float32Array(inputSize);

    // 计算缩放比例（保持宽高比）
    const scaleX = this.inputWidth / imageWidth;
    const scaleY = this.inputHeight / imageHeight;
    const scale = Math.min(scaleX, scaleY);

    const scaledWidth = Math.floor(imageWidth * scale);
    const scaledHeight = Math.floor(imageHeight * scale);

    // 填充到目标尺寸（居中）
    const offsetX = Math.floor((this.inputWidth - scaledWidth) / 2);
    const offsetY = Math.floor((this.inputHeight - scaledHeight) / 2);

    // 简化的预处理：将图像缩放到目标尺寸并归一化
    // 实际应用中，应该使用更精确的图像处理库（如 expo-image-manipulator）
    for (let y = 0; y < this.inputHeight; y++) {
      for (let x = 0; x < this.inputWidth; x++) {
        const dstIdx = (y * this.inputWidth + x) * 3;

        // 计算源图像坐标
        const srcX = Math.floor((x - offsetX) / scale);
        const srcY = Math.floor((y - offsetY) / scale);

        if (srcX >= 0 && srcX < imageWidth && srcY >= 0 && srcY < imageHeight) {
          const srcIdx = (srcY * imageWidth + srcX) * 4; // RGBA

          // 转换为 RGB 并归一化到 [0, 1]
          inputData[dstIdx] = imageData[srcIdx] / 255.0; // R
          inputData[dstIdx + 1] = imageData[srcIdx + 1] / 255.0; // G
          inputData[dstIdx + 2] = imageData[srcIdx + 2] / 255.0; // B
        } else {
          // 填充区域使用黑色 (0, 0, 0)
          inputData[dstIdx] = 0;
          inputData[dstIdx + 1] = 0;
          inputData[dstIdx + 2] = 0;
        }
      }
    }

    return inputData;
  }

  postprocess(
    outputs: Float32Array | number[],
    originalWidth: number,
    originalHeight: number
  ): Detection[] {
    if (!this.interpreter) {
      throw new Error('Model not loaded');
    }

    const detections: Array<{
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      confidence: number;
      classId: number;
    }> = [];

    // 输出格式: [1, 84, 8400] 或 [84, 8400]
    // 转换为: [8400, 84] - 每个检测框有84个特征
    let outputArray: number[];
    if (Array.isArray(outputs)) {
      outputArray = outputs;
    } else {
      outputArray = Array.from(outputs);
    }

    // 假设输出是扁平化的 [8400 * 84] 或 [1 * 84 * 8400]
    const numDetections = 8400;
    const numFeatures = 84; // 4 (bbox) + 80 (classes)

    // 计算缩放比例
    const scaleX = originalWidth / this.inputWidth;
    const scaleY = originalHeight / this.inputHeight;

    // 处理每个检测框
    for (let i = 0; i < numDetections; i++) {
      const baseIdx = i * numFeatures;

      // 格式: [x_center, y_center, width, height, class_scores...]
      // 坐标是归一化的 (0-1)，相对于输入尺寸 (640x640)
      const xCenterNorm = outputArray[baseIdx];
      const yCenterNorm = outputArray[baseIdx + 1];
      const widthNorm = outputArray[baseIdx + 2];
      const heightNorm = outputArray[baseIdx + 3];

      // 找到最高分的类别
      let maxScore = 0;
      let classId = 0;
      for (let j = 0; j < 80; j++) {
        const score = outputArray[baseIdx + 4 + j];
        if (score > maxScore) {
          maxScore = score;
          classId = j;
        }
      }

      const confidence = maxScore;

      if (confidence < this.confThreshold) {
        continue;
      }

      // 将归一化坐标转换为相对于640x640的像素坐标
      const xCenter = xCenterNorm * this.inputWidth;
      const yCenter = yCenterNorm * this.inputHeight;
      const width = widthNorm * this.inputWidth;
      const height = heightNorm * this.inputHeight;

      // 缩放到原始图像尺寸
      const xCenterScaled = xCenter * scaleX;
      const yCenterScaled = yCenter * scaleY;
      const widthScaled = width * scaleX;
      const heightScaled = height * scaleY;

      // 转换为左上角和右下角坐标
      const x1 = Math.max(0, Math.min(xCenterScaled - widthScaled / 2, originalWidth));
      const y1 = Math.max(0, Math.min(yCenterScaled - heightScaled / 2, originalHeight));
      const x2 = Math.max(0, Math.min(xCenterScaled + widthScaled / 2, originalWidth));
      const y2 = Math.max(0, Math.min(yCenterScaled + heightScaled / 2, originalHeight));

      // 确保边界框有效
      if (x2 > x1 && y2 > y1) {
        detections.push({
          x1,
          y1,
          x2,
          y2,
          confidence,
          classId,
        });
      }
    }

    // 应用 NMS
    const filteredDetections = this.nms(detections);

    // 转换为 Detection 格式
    return filteredDetections.map((det) => ({
      ...det,
      className: classId < COCO_CLASS_NAMES.length ? COCO_CLASS_NAMES[det.classId] : `Class ${det.classId}`,
    }));
  }

  private nms(
    detections: Array<{
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      confidence: number;
      classId: number;
    }>
  ): Array<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    confidence: number;
    classId: number;
  }> {
    if (detections.length === 0) {
      return [];
    }

    // 按置信度排序
    const sorted = [...detections].sort((a, b) => b.confidence - a.confidence);

    const keep: typeof detections = [];
    while (sorted.length > 0) {
      // 保留置信度最高的
      const current = sorted.shift()!;
      keep.push(current);

      // 移除与当前框 IoU 过高的框
      for (let i = sorted.length - 1; i >= 0; i--) {
        if (this.calculateIoU(current, sorted[i]) >= this.iouThreshold) {
          sorted.splice(i, 1);
        }
      }
    }

    return keep;
  }

  private calculateIoU(
    box1: { x1: number; y1: number; x2: number; y2: number },
    box2: { x1: number; y1: number; x2: number; y2: number }
  ): number {
    // 计算交集
    const x1I = Math.max(box1.x1, box2.x1);
    const y1I = Math.max(box1.y1, box2.y1);
    const x2I = Math.min(box1.x2, box2.x2);
    const y2I = Math.min(box1.y2, box2.y2);

    if (x2I < x1I || y2I < y1I) {
      return 0.0;
    }

    const intersection = (x2I - x1I) * (y2I - y1I);

    // 计算并集
    const area1 = (box1.x2 - box1.x1) * (box1.y2 - box1.y1);
    const area2 = (box2.x2 - box2.x1) * (box2.y2 - box2.y1);
    const union = area1 + area2 - intersection;

    if (union === 0) {
      return 0.0;
    }

    return intersection / union;
  }

  async detect(
    imageData: Uint8Array,
    imageWidth: number,
    imageHeight: number
  ): Promise<Detection[]> {
    if (!this.interpreter) {
      throw new Error('Model not loaded');
    }

    // 预处理
    const inputData = this.preprocessImage(imageData, imageWidth, imageHeight);

    // 运行推理
    // react-native-fast-tflite 的 run 方法接受 Float32Array 和形状
    const inputShape = [1, this.inputHeight, this.inputWidth, 3];
    const outputs = await this.interpreter.run(inputData, inputShape);

    // 后处理
    const detections = this.postprocess(outputs, imageWidth, imageHeight);

    return detections;
  }
}


// 条件导入 react-native-fast-tflite
// 如果原生模块未链接，会抛出错误，我们需要捕获它
let Interpreter: any;
let isTFLiteAvailable = false;

try {
  const TFLiteModule = require('react-native-fast-tflite');
  // 检查 Interpreter 是否存在
  if (TFLiteModule && TFLiteModule.Interpreter && typeof TFLiteModule.Interpreter === 'function') {
    Interpreter = TFLiteModule.Interpreter;
    isTFLiteAvailable = true;
    console.log('react-native-fast-tflite module loaded successfully');
  } else {
    console.warn('react-native-fast-tflite module found but Interpreter is not available');
    isTFLiteAvailable = false;
  }
} catch (error) {
  console.warn(
    'react-native-fast-tflite not available. Please run: npx expo prebuild && npx expo run:ios (or run:android)'
  );
  isTFLiteAvailable = false;
}

// 如果模块不可用，创建一个占位符类
if (!isTFLiteAvailable) {
  Interpreter = class {
    private initialized = false;
    constructor(_modelPath: number) {
      // 不在这里抛出错误，让 loadModel 方法处理
      this.initialized = false;
    }
    async run(_input: Float32Array, _shape: number[]): Promise<Float32Array> {
      throw new Error(
        'react-native-fast-tflite native module not linked. Please run: npx expo prebuild && npx expo run:ios (or run:android)'
      );
    }
  };
}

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

/**
 * YOLO 检测器类
 * 参考 Python 实现：https://github.com/XenosK/google-ai-edge/blob/main/main_picture.py
 * 使用 react-native-fast-tflite 加载模型
 */
export class YOLODetectorPicture {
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

  /**
   * 加载模型
   * 参考 Python: self.interpreter = tflite.Interpreter(model_path=model_path)
   */
  async loadModel(modelPath: number): Promise<void> {
    // 检查模块是否可用
    if (!isTFLiteAvailable || !Interpreter || typeof Interpreter !== 'function') {
      const errorMessage =
        'react-native-fast-tflite native module not linked.\n\n' +
        'To fix this, please run:\n' +
        '1. npx expo prebuild\n' +
        '2. npx expo run:ios (or npx expo run:android)\n\n' +
        'Note: This requires a development build. The Expo Go app does not support native modules.';
      console.error(errorMessage);
      throw new Error(errorMessage);
    }

    try {
      // 使用 react-native-fast-tflite 加载模型
      this.interpreter = new Interpreter(modelPath);
      
      // 验证 interpreter 是否成功创建
      if (!this.interpreter) {
        throw new Error('Failed to create Interpreter instance');
      }
      
      console.log('='.repeat(50));
      console.log('YOLO model loaded successfully');
      console.log(`Input size: ${this.inputWidth} x ${this.inputHeight}`);
      console.log(`Confidence threshold: ${this.confThreshold}`);
      console.log(`IoU threshold: ${this.iouThreshold}`);
      console.log('='.repeat(50));
    } catch (error) {
      console.error('Failed to load YOLO model:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      // 如果是原型错误，提供更友好的提示
      if (errorMessage.includes('prototype') || errorMessage.includes('undefined')) {
        throw new Error(
          'react-native-fast-tflite native module not properly linked.\n\n' +
          'Please ensure you have:\n' +
          '1. Run: npx expo prebuild\n' +
          '2. Run: npx expo run:ios (or npx expo run:android)\n' +
          '3. Restart the development server'
        );
      }
      
      throw error;
    }
  }

  /**
   * 预处理图像
   * 参考 Python preprocess 方法：
   * - 转换为 RGB
   * - 调整大小到模型输入尺寸
   * - 归一化到 [0, 1] 并转换为 float32
   * - 添加批次维度: [1, 640, 640, 3]
   */
  preprocess(
    imageData: Uint8Array,
    imageWidth: number,
    imageHeight: number
  ): Float32Array {
    // 假设 imageData 是 RGBA 格式 (width * height * 4)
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

    // 将图像缩放到目标尺寸并归一化
    // 参考 Python: image_normalized = image_resized.astype(np.float32) / 255.0
    for (let y = 0; y < this.inputHeight; y++) {
      for (let x = 0; x < this.inputWidth; x++) {
        const dstIdx = (y * this.inputWidth + x) * 3;

        // 计算源图像坐标
        const srcX = Math.floor((x - offsetX) / scale);
        const srcY = Math.floor((y - offsetY) / scale);

        if (srcX >= 0 && srcX < imageWidth && srcY >= 0 && srcY < imageHeight) {
          const srcIdx = (srcY * imageWidth + srcX) * 4; // RGBA

          // 转换为 RGB 并归一化到 [0, 1]
          // 注意：OpenCV 使用 BGR，但这里我们从 RGBA 转换为 RGB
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

  /**
   * 后处理模型输出
   * 参考 Python postprocess 方法
   * 输出格式: [1, 84, 8400]
   * - 84 = 4 (bbox: x_center, y_center, width, height) + 80 (class scores)
   * - 8400 = 检测框数量
   */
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

    // 处理输出形状
    // 参考 Python: outputs = outputs[0].transpose(1, 0)  # [84, 8400] -> [8400, 84]
    let reshapedOutputs: number[][];
    
    const totalElements = outputArray.length;
    const expectedElements = 1 * 84 * 8400; // [1, 84, 8400]
    const expectedElements2 = 84 * 8400; // [84, 8400]

    if (totalElements === expectedElements) {
      // 扁平化的 [1, 84, 8400] -> [8400, 84]
      reshapedOutputs = [];
      for (let i = 0; i < 8400; i++) {
        const row: number[] = [];
        for (let j = 0; j < 84; j++) {
          // 转置: [1, 84, 8400] -> [8400, 84]
          row.push(outputArray[j * 8400 + i]);
        }
        reshapedOutputs.push(row);
      }
    } else if (totalElements === expectedElements2) {
      // 扁平化的 [84, 8400] -> [8400, 84]
      reshapedOutputs = [];
      for (let i = 0; i < 8400; i++) {
        const row: number[] = [];
        for (let j = 0; j < 84; j++) {
          row.push(outputArray[j * 8400 + i]);
        }
        reshapedOutputs.push(row);
      }
    } else {
      // 尝试自动检测形状
      const numDetections = Math.floor(totalElements / 84);
      if (numDetections * 84 !== totalElements) {
        console.warn(`Unexpected output shape. Total elements: ${totalElements}`);
        return [];
      }
      reshapedOutputs = [];
      for (let i = 0; i < numDetections; i++) {
        reshapedOutputs.push(outputArray.slice(i * 84, (i + 1) * 84));
      }
    }

    // 计算缩放比例
    // 参考 Python: scale_x = orig_w / self.input_width
    const scaleX = originalWidth / this.inputWidth;
    const scaleY = originalHeight / this.inputHeight;

    // 处理每个检测框
    // 参考 Python: for detection in outputs:
    for (const detection of reshapedOutputs) {
      // 格式: [x_center, y_center, width, height, class_scores...]
      // 坐标是归一化的 (0-1)，相对于输入尺寸 (640x640)
      const xCenterNorm = detection[0];
      const yCenterNorm = detection[1];
      const widthNorm = detection[2];
      const heightNorm = detection[3];
      const classScores = detection.slice(4);

      // 找到最高分的类别
      // 参考 Python: class_id = np.argmax(class_scores)
      let maxScore = 0;
      let classId = 0;
      for (let j = 0; j < classScores.length; j++) {
        if (classScores[j] > maxScore) {
          maxScore = classScores[j];
          classId = j;
        }
      }

      const confidence = maxScore;

      // 参考 Python: if conf < self.conf_threshold: continue
      if (confidence < this.confThreshold) {
        continue;
      }

      // 将归一化坐标转换为相对于640x640的像素坐标
      // 参考 Python:
      // x_center = x_center_norm * self.input_width
      // y_center = y_center_norm * self.input_height
      const xCenter = xCenterNorm * this.inputWidth;
      const yCenter = yCenterNorm * this.inputHeight;
      const width = widthNorm * this.inputWidth;
      const height = heightNorm * this.inputHeight;

      // 缩放到原始图像尺寸
      // 参考 Python:
      // x_center_scaled = x_center * scale_x
      // y_center_scaled = y_center * scale_y
      const xCenterScaled = xCenter * scaleX;
      const yCenterScaled = yCenter * scaleY;
      const widthScaled = width * scaleX;
      const heightScaled = height * scaleY;

      // 转换为左上角和右下角坐标
      // 参考 Python:
      // x1 = int(x_center_scaled - width_scaled / 2)
      // y1 = int(y_center_scaled - height_scaled / 2)
      let x1 = Math.round(xCenterScaled - widthScaled / 2);
      let y1 = Math.round(yCenterScaled - heightScaled / 2);
      let x2 = Math.round(xCenterScaled + widthScaled / 2);
      let y2 = Math.round(yCenterScaled + heightScaled / 2);

      // 确保坐标在图像范围内
      // 参考 Python:
      // x1 = max(0, min(x1, orig_w))
      x1 = Math.max(0, Math.min(x1, originalWidth));
      y1 = Math.max(0, Math.min(y1, originalHeight));
      x2 = Math.max(0, Math.min(x2, originalWidth));
      y2 = Math.max(0, Math.min(y2, originalHeight));

      // 确保边界框有效
      // 参考 Python: if x2 > x1 and y2 > y1:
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
    // 参考 Python: detections = self.nms(detections)
    const filteredDetections = this.nms(detections);

    // 转换为 Detection 格式
    return filteredDetections.map((det) => ({
      ...det,
      className:
        det.classId < COCO_CLASS_NAMES.length
          ? COCO_CLASS_NAMES[det.classId]
          : `Class ${det.classId}`,
    }));
  }

  /**
   * 非极大值抑制 (NMS)
   * 参考 Python nms 方法
   */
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
    // 参考 Python: if len(detections) == 0: return []
    if (detections.length === 0) {
      return [];
    }

    // 按置信度排序
    // 参考 Python: detections = sorted(detections, key=lambda x: x[4], reverse=True)
    const sorted = [...detections].sort((a, b) => b.confidence - a.confidence);

    const keep: typeof detections = [];
    // 参考 Python: while detections:
    while (sorted.length > 0) {
      // 保留置信度最高的
      // 参考 Python: current = detections.pop(0)
      const current = sorted.shift()!;
      keep.push(current);

      // 移除与当前框 IoU 过高的框
      // 参考 Python:
      // detections = [
      //   det for det in detections
      //   if self.calculate_iou(current, det) < self.iou_threshold
      // ]
      for (let i = sorted.length - 1; i >= 0; i--) {
        if (this.calculateIoU(current, sorted[i]) >= this.iouThreshold) {
          sorted.splice(i, 1);
        }
      }
    }

    return keep;
  }

  /**
   * 计算两个边界框的 IoU
   * 参考 Python calculate_iou 方法
   */
  private calculateIoU(
    box1: { x1: number; y1: number; x2: number; y2: number },
    box2: { x1: number; y1: number; x2: number; y2: number }
  ): number {
    // 计算交集
    // 参考 Python:
    // x1_i = max(x1_1, x1_2)
    // y1_i = max(y1_1, y1_2)
    // x2_i = min(x2_1, x2_2)
    // y2_i = min(y2_1, y2_2)
    const x1I = Math.max(box1.x1, box2.x1);
    const y1I = Math.max(box1.y1, box2.y1);
    const x2I = Math.min(box1.x2, box2.x2);
    const y2I = Math.min(box1.y2, box2.y2);

    if (x2I < x1I || y2I < y1I) {
      return 0.0;
    }

    // 参考 Python: intersection = (x2_i - x1_i) * (y2_i - y1_i)
    const intersection = (x2I - x1I) * (y2I - y1I);

    // 计算并集
    // 参考 Python:
    // area1 = (x2_1 - x1_1) * (y2_1 - y1_1)
    // area2 = (x2_2 - x1_2) * (y2_2 - y1_2)
    // union = area1 + area2 - intersection
    const area1 = (box1.x2 - box1.x1) * (box1.y2 - box1.y1);
    const area2 = (box2.x2 - box2.x1) * (box2.y2 - box2.y1);
    const union = area1 + area2 - intersection;

    if (union === 0) {
      return 0.0;
    }

    // 参考 Python: return intersection / union
    return intersection / union;
  }

  /**
   * 对图像进行检测
   * 参考 Python detect 方法
   */
  async detect(
    imageData: Uint8Array,
    imageWidth: number,
    imageHeight: number
  ): Promise<Detection[]> {
    if (!this.interpreter) {
      throw new Error('Model not loaded');
    }

    // 预处理
    // 参考 Python: input_data = self.preprocess(image)
    const inputData = this.preprocess(imageData, imageWidth, imageHeight);

    // 运行推理
    // 参考 Python:
    // self.interpreter.set_tensor(input_index, input_data)
    // self.interpreter.invoke()
    // outputs = self.interpreter.get_tensor(output_index)
    // react-native-fast-tflite 的 run 方法接受 Float32Array 和形状
    const inputShape = [1, this.inputHeight, this.inputWidth, 3];
    const outputs = await this.interpreter.run(inputData, inputShape);

    // 后处理
    // 参考 Python: detections = self.postprocess(outputs, original_shape)
    const detections = this.postprocess(outputs, imageWidth, imageHeight);

    return detections;
  }
}


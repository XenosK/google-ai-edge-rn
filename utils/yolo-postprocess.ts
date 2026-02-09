import { COCO_CLASS_NAMES } from './coco-classes';

/**
 * 检测结果接口
 */
export interface Detection {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  confidence: number;
  classId: number;
  className: string;
}

/**
 * 计算两个边界框的 IoU (Intersection over Union)
 * 
 * @param box1 第一个边界框
 * @param box2 第二个边界框
 * @returns IoU 值 (0-1)
 */
export function calculateIoU(
  box1: { x1: number; y1: number; x2: number; y2: number },
  box2: { x1: number; y1: number; x2: number; y2: number }
): number {
  const x1I = Math.max(box1.x1, box2.x1);
  const y1I = Math.max(box1.y1, box2.y1);
  const x2I = Math.min(box1.x2, box2.x2);
  const y2I = Math.min(box1.y2, box2.y2);

  if (x2I < x1I || y2I < y1I) {
    return 0.0;
  }

  const intersection = (x2I - x1I) * (y2I - y1I);
  const area1 = (box1.x2 - box1.x1) * (box1.y2 - box1.y1);
  const area2 = (box2.x2 - box2.x1) * (box2.y2 - box2.y1);
  const union = area1 + area2 - intersection;

  if (union === 0) {
    return 0.0;
  }

  return intersection / union;
}

/**
 * 非极大值抑制 (NMS - Non-Maximum Suppression)
 * 
 * @param detections 检测结果数组
 * @param iouThreshold IoU 阈值，默认 0.45
 * @returns 过滤后的检测结果
 */
export function nms(
  detections: Array<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    confidence: number;
    classId: number;
  }>,
  iouThreshold: number = 0.45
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

  const sorted = [...detections].sort((a, b) => b.confidence - a.confidence);
  const keep: typeof detections = [];

  while (sorted.length > 0) {
    const current = sorted.shift()!;
    keep.push(current);

    for (let i = sorted.length - 1; i >= 0; i--) {
      if (calculateIoU(current, sorted[i]) >= iouThreshold) {
        sorted.splice(i, 1);
      }
    }
  }

  return keep;
}

/**
 * 后处理模型输出
 * 参考 React 项目的实现，处理输出形状 [1, 84, 8400] 或 [84, 8400]
 * react-native-fast-tflite 返回的是 TypedArray，需要转置为 [8400, 84] 格式
 * 
 * @param outputs 模型输出数据
 * @param originalWidth 原始图片宽度
 * @param originalHeight 原始图片高度
 * @param confThreshold 置信度阈值，默认 0.25
 * @returns 检测结果数组
 */
export function postprocess(
  outputs: Float32Array | number[],
  originalWidth: number,
  originalHeight: number,
  confThreshold: number = 0.25
): Detection[] {
  // 转换为数组格式
  const outputArray = Array.isArray(outputs) ? outputs : Array.from(outputs);
  
  // 检查输出形状并重塑
  // YOLO 输出格式可能是：
  // - [1, 84, 8400] 扁平化: 1 * 84 * 8400 = 705,600
  // - [84, 8400] 扁平化: 84 * 8400 = 705,600
  // - [8400, 84] 扁平化: 8400 * 84 = 705,600
  const totalElements = outputArray.length;
  const expectedElements1 = 1 * 84 * 8400; // [1, 84, 8400]
  const expectedElements2 = 84 * 8400; // [84, 8400]
  const expectedElements3 = 8400 * 84; // [8400, 84]
  
  let reshapedArray: number[];
  
  if (totalElements === expectedElements1 || totalElements === expectedElements2) {
    // 需要转置：从 [84, 8400] 转换为 [8400, 84]
    // 参考 Python: outputs = outputs[0].transpose(1, 0)  # [84, 8400] -> [8400, 84]
    reshapedArray = [];
    for (let i = 0; i < 8400; i++) {
      for (let j = 0; j < 84; j++) {
        // 转置索引: [84, 8400] 的 (j, i) -> [8400, 84] 的 (i, j)
        // 扁平化索引: j * 8400 + i
        reshapedArray.push(outputArray[j * 8400 + i]);
      }
    }
  } else if (totalElements === expectedElements3) {
    // 已经是 [8400, 84] 格式，直接使用
    reshapedArray = outputArray;
  } else {
    console.warn(`[postprocess] 意外的输出长度: ${totalElements}, 期望: ${expectedElements1}, ${expectedElements2}, 或 ${expectedElements3}`);
    // 尝试按 [8400, 84] 格式处理
    const numDetections = Math.floor(totalElements / 84);
    if (numDetections * 84 !== totalElements) {
      throw new Error(`输出长度 ${totalElements} 不能被 84 整除`);
    }
    reshapedArray = outputArray;
  }
  
  // 现在 reshapedArray 是 [8400, 84] 格式的扁平数组
  const numDetections = 8400;
  const numFeatures = 84;
  
  console.log('[postprocess] 原始输出长度:', totalElements);
  console.log('[postprocess] 重塑后长度:', reshapedArray.length);
  console.log('[postprocess] 检测框数量:', numDetections);
  console.log('[postprocess] 每个检测框特征数:', numFeatures);
  
  const detections: Array<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    confidence: number;
    classId: number;
  }> = [];

  const inputWidth = 640;
  const inputHeight = 640;
  const scaleX = originalWidth / inputWidth;
  const scaleY = originalHeight / inputHeight;

  for (let i = 0; i < numDetections; i++) {
    const baseIdx = i * numFeatures;

    // 格式: [x_center, y_center, width, height, class_scores...]
    // 坐标是归一化的 (0-1)，相对于输入尺寸 (640x640)
    const xCenterNorm = reshapedArray[baseIdx];
    const yCenterNorm = reshapedArray[baseIdx + 1];
    const widthNorm = reshapedArray[baseIdx + 2];
    const heightNorm = reshapedArray[baseIdx + 3];

    // 找到最高分的类别
    let maxScore = 0;
    let classId = 0;
    for (let j = 0; j < 80; j++) {
      const score = reshapedArray[baseIdx + 4 + j];
      if (score > maxScore) {
        maxScore = score;
        classId = j;
      }
    }

    const confidence = maxScore;

    if (confidence < confThreshold) {
      continue;
    }

    // 将归一化坐标转换为相对于640x640的像素坐标
    const xCenter = xCenterNorm * inputWidth;
    const yCenter = yCenterNorm * inputHeight;
    const width = widthNorm * inputWidth;
    const height = heightNorm * inputHeight;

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
  const filteredDetections = nms(detections);

  // 转换为 Detection 格式
  return filteredDetections.map((det) => ({
    ...det,
    className:
      det.classId < COCO_CLASS_NAMES.length
        ? COCO_CLASS_NAMES[det.classId]
        : `Class ${det.classId}`,
  }));
}


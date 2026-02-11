/**
 * 检测结果类型定义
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
 * 边界框类型
 */
export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/**
 * 图像信息类型
 */
export interface ImageInfo {
  path: string;
  width: number;
  height: number;
}

/**
 * 图像缩放信息类型
 */
export interface ImageScale {
  scaleX: number;
  scaleY: number;
  displayWidth: number;
  displayHeight: number;
  imageDisplayWidth: number;
  imageDisplayHeight: number;
  offsetX: number;
  offsetY: number;
}

import { useEffect, useState } from 'react';
import { Dimensions } from 'react-native';

import type { ImageInfo, ImageScale } from '@/types/detection';

/**
 * 图像缩放计算 Hook
 * 计算图片在容器中的显示尺寸和缩放比例
 */
export function useImageScale(imageInfo: ImageInfo | null, selectedImage: string | null) {
  const [imageScale, setImageScale] = useState<ImageScale>({
    scaleX: 1,
    scaleY: 1,
    displayWidth: 0,
    displayHeight: 0,
    imageDisplayWidth: 0,
    imageDisplayHeight: 0,
    offsetX: 0,
    offsetY: 0,
  });

  useEffect(() => {
    if (!imageInfo || !selectedImage) {
      setImageScale({
        scaleX: 1,
        scaleY: 1,
        displayWidth: 0,
        displayHeight: 0,
        imageDisplayWidth: 0,
        imageDisplayHeight: 0,
        offsetX: 0,
        offsetY: 0,
      });
    }
  }, [imageInfo, selectedImage]);

  /**
   * 处理容器布局变化
   */
  const handleLayout = (containerWidth: number, containerHeight: number) => {
    if (!imageInfo) return;

    const imageAspectRatio = imageInfo.width / imageInfo.height;
    const containerAspectRatio = containerWidth / containerHeight;

    let actualDisplayWidth: number;
    let actualDisplayHeight: number;

    if (imageAspectRatio > containerAspectRatio) {
      actualDisplayWidth = containerWidth;
      actualDisplayHeight = containerWidth / imageAspectRatio;
    } else {
      actualDisplayHeight = containerHeight;
      actualDisplayWidth = containerHeight * imageAspectRatio;
    }

    const scaleX = actualDisplayWidth / imageInfo.width;
    const scaleY = actualDisplayHeight / imageInfo.height;
    const offsetX = (containerWidth - actualDisplayWidth) / 2;
    const offsetY = (containerHeight - actualDisplayHeight) / 2;

    setImageScale({
      scaleX,
      scaleY,
      displayWidth: containerWidth,
      displayHeight: containerHeight,
      imageDisplayWidth: actualDisplayWidth,
      imageDisplayHeight: actualDisplayHeight,
      offsetX,
      offsetY,
    });
  };

  /**
   * 处理图片加载完成
   */
  const handleImageLoad = (containerWidth?: number, containerHeight?: number) => {
    if (!imageInfo) return;

    const defaultWidth = Dimensions.get('window').width - 32;
    const containerW = containerWidth || imageScale.displayWidth || defaultWidth;
    const containerH = containerHeight || imageScale.displayHeight || containerW;

    const imageAspectRatio = imageInfo.width / imageInfo.height;
    const containerAspectRatio = containerW / containerH;

    let actualDisplayWidth: number;
    let actualDisplayHeight: number;

    if (imageAspectRatio > containerAspectRatio) {
      actualDisplayWidth = containerW;
      actualDisplayHeight = containerW / imageAspectRatio;
    } else {
      actualDisplayHeight = containerH;
      actualDisplayWidth = containerH * imageAspectRatio;
    }

    const scaleX = actualDisplayWidth / imageInfo.width;
    const scaleY = actualDisplayHeight / imageInfo.height;
    const offsetX = (containerW - actualDisplayWidth) / 2;
    const offsetY = (containerH - actualDisplayHeight) / 2;

    setImageScale({
      scaleX,
      scaleY,
      displayWidth: containerW,
      displayHeight: containerH,
      imageDisplayWidth: actualDisplayWidth,
      imageDisplayHeight: actualDisplayHeight,
      offsetX,
      offsetY,
    });
  };

  return {
    imageScale,
    handleLayout,
    handleImageLoad,
  };
}

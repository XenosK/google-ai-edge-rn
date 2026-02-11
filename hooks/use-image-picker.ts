import { useState } from 'react';
import { Alert } from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';

import type { ImageInfo } from '@/types/detection';

/**
 * 图像选择器 Hook
 * 封装从相册选择图片和拍照的逻辑
 */
export function useImagePicker() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageInfo, setImageInfo] = useState<ImageInfo | null>(null);

  /**
   * 从相册选择图片
   */
  const pickImageFromGallery = async () => {
    try {
      const image = await ImagePicker.openPicker({
        cropping: false,
        includeBase64: false,
        compressImageQuality: 1,
      });

      if (image && image.path) {
        setSelectedImage(image.path);
        setImageInfo({
          path: image.path,
          width: image.width,
          height: image.height,
        });
        console.log('Selected image:', {
          path: image.path,
          width: image.width,
          height: image.height,
        });
        return true;
      }
      return false;
    } catch (error: any) {
      if (error.message !== 'User cancelled image selection') {
        Alert.alert('错误', `选择图片失败: ${error.message}`);
      }
      return false;
    }
  };

  /**
   * 从相机拍照
   */
  const takePhoto = async () => {
    try {
      const image = await ImagePicker.openCamera({
        cropping: false,
        includeBase64: false,
        compressImageQuality: 1,
      });

      if (image && image.path) {
        setSelectedImage(image.path);
        setImageInfo({
          path: image.path,
          width: image.width,
          height: image.height,
        });
        console.log('Captured image:', {
          path: image.path,
          width: image.width,
          height: image.height,
        });
        return true;
      }
      return false;
    } catch (error: any) {
      if (error.message !== 'User cancelled image selection') {
        Alert.alert('错误', `拍照失败: ${error.message}`);
      }
      return false;
    }
  };

  /**
   * 清除选择的图片
   */
  const clearImage = () => {
    setSelectedImage(null);
    setImageInfo(null);
  };

  return {
    selectedImage,
    imageInfo,
    pickImageFromGallery,
    takePhoto,
    clearImage,
  };
}

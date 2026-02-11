import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ImagePickerButtonsProps {
  onPickFromGallery: () => void;
  onTakePhoto: () => void;
  disabled?: boolean;
}

/**
 * 图像选择器按钮组件
 */
export function ImagePickerButtons({
  onPickFromGallery,
  onTakePhoto,
  disabled = false,
}: ImagePickerButtonsProps) {
  return (
    <View style={styles.buttonContainer}>
      <TouchableOpacity
        style={[styles.button, styles.galleryButton, disabled && styles.buttonDisabled]}
        onPress={onPickFromGallery}
        disabled={disabled}>
        <Text style={styles.buttonText}>从相册选择</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.cameraButton, disabled && styles.buttonDisabled]}
        onPress={onTakePhoto}
        disabled={disabled}>
        <Text style={styles.buttonText}>拍照</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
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
  galleryButton: {
    backgroundColor: '#007AFF',
  },
  cameraButton: {
    backgroundColor: '#34C759',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

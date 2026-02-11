import { useTensorflowModel } from 'react-native-fast-tflite';

/**
 * TensorFlow Lite 模型 Hook
 * 封装模型加载逻辑，提供统一的模型接口
 */
export function useTFLiteModel(modelPath: number) {
  const model = useTensorflowModel(modelPath);
  const actualModel = model.state === 'loaded' ? model.model : undefined;

  return {
    model: actualModel,
    isLoading: model.state === 'loading',
    isLoaded: model.state === 'loaded',
    isError: model.state === 'error',
    error: model.error,
  };
}

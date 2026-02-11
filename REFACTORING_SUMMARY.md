# 代码重构总结

## 📋 重构目标

将 `features/glass/screens/glass.tsx` 中的代码按功能模块化，提取为可复用的组件、hooks 和工具函数，以便在其他页面也能使用 TensorFlow Lite 模型。

## 🗂️ 新的目录结构

### 类型定义 (`types/`)
- **`detection.ts`**: 检测相关的类型定义
  - `Detection`: 检测结果类型
  - `BoundingBox`: 边界框类型
  - `ImageInfo`: 图像信息类型
  - `ImageScale`: 图像缩放信息类型

### 常量 (`constants/`)
- **`coco-classes.ts`**: COCO 数据集类别名称
  - `COCO_CLASS_NAMES`: 类别名称数组
  - `getClassName()`: 根据类别 ID 获取类别名称

### 工具函数 (`utils/`)
- **`image-processor.ts`**: 图像处理工具
  - `readImagePixels()`: 使用 GLView 读取图片像素数据并转换为模型输入格式

- **`yolo-postprocess.ts`**: YOLO 后处理工具（已存在，已更新）
  - `calculateIoU()`: 计算两个边界框的 IoU
  - `nms()`: 非极大值抑制
  - `postprocess()`: 后处理模型输出

### Hooks (`hooks/`)
- **`use-tflite-model.ts`**: TensorFlow Lite 模型 Hook
  - 封装模型加载逻辑，提供统一的模型接口
  - 返回：`model`, `isLoading`, `isLoaded`, `isError`, `error`

- **`use-image-picker.ts`**: 图像选择器 Hook
  - 封装从相册选择图片和拍照的逻辑
  - 提供：`selectedImage`, `imageInfo`, `pickImageFromGallery()`, `takePhoto()`, `clearImage()`

- **`use-image-scale.ts`**: 图像缩放计算 Hook
  - 计算图片在容器中的显示尺寸和缩放比例
  - 提供：`imageScale`, `handleLayout()`, `handleImageLoad()`

### 组件 (`components/`)
- **`image-picker-buttons.tsx`**: 图像选择器按钮组件
  - 统一的图像选择 UI 组件

- **`detection-overlay.tsx`**: 检测结果覆盖层组件
  - 在图片上绘制检测框和标签

- **`detection-results.tsx`**: 检测结果列表组件
  - 显示检测结果的列表

## 📝 重构后的 `glass.tsx`

重构后的 `glass.tsx` 现在：
- **代码行数**: 从 ~1200 行减少到 ~300 行
- **职责清晰**: 只负责页面布局和状态管理
- **可复用性**: 所有功能模块都可以在其他页面使用

## 🔄 使用示例

### 在其他页面使用 TensorFlow Lite 模型

```typescript
import { useTFLiteModel } from '@/hooks/use-tflite-model';
import { readImagePixels } from '@/utils/image-processor';
import { postprocess } from '@/utils/yolo-postprocess';

function MyPage() {
  // 1. 加载模型
  const { model, isLoading, isLoaded } = useTFLiteModel(
    require('@/assets/models/yolo11n_float32.tflite')
  );

  // 2. 处理图片
  const processImage = async (imagePath: string, width: number, height: number) => {
    // 读取像素数据
    const pixelData = await readImagePixels(imagePath, width, height);
    
    // 运行模型推理
    const outputs = await model.run([pixelData]);
    
    // 后处理
    const detections = postprocess(outputs[0], width, height, 0.25);
    
    return detections;
  };

  // ...
}
```

### 使用图像选择器

```typescript
import { useImagePicker } from '@/hooks/use-image-picker';
import { ImagePickerButtons } from '@/components/image-picker-buttons';

function MyPage() {
  const { selectedImage, imageInfo, pickImageFromGallery, takePhoto } = useImagePicker();

  return (
    <View>
      <ImagePickerButtons
        onPickFromGallery={pickImageFromGallery}
        onTakePhoto={takePhoto}
        disabled={false}
      />
      {/* ... */}
    </View>
  );
}
```

### 使用检测结果组件

```typescript
import { DetectionOverlay } from '@/components/detection-overlay';
import { DetectionResults } from '@/components/detection-results';
import { useImageScale } from '@/hooks/use-image-scale';

function MyPage() {
  const [detections, setDetections] = useState<Detection[]>([]);
  const { imageScale, handleLayout } = useImageScale(imageInfo, selectedImage);

  return (
    <View>
      <Image source={{ uri: selectedImage }} />
      <DetectionOverlay
        detections={detections}
        imageScale={imageScale}
        confidenceThreshold={25}
      />
      <DetectionResults detections={detections} />
    </View>
  );
}
```

## ✅ 优势

1. **模块化**: 每个功能都是独立的模块，易于维护和测试
2. **可复用**: 所有模块都可以在其他页面使用
3. **类型安全**: 使用 TypeScript 类型定义，提供完整的类型检查
4. **职责分离**: UI、业务逻辑、工具函数分离清晰
5. **易于扩展**: 新增功能时只需添加新的模块，不影响现有代码

## 📚 相关文件

- `types/detection.ts` - 类型定义
- `constants/coco-classes.ts` - 常量定义
- `utils/image-processor.ts` - 图像处理工具
- `utils/yolo-postprocess.ts` - YOLO 后处理工具
- `hooks/use-tflite-model.ts` - 模型加载 Hook
- `hooks/use-image-picker.ts` - 图像选择 Hook
- `hooks/use-image-scale.ts` - 图像缩放 Hook
- `components/image-picker-buttons.tsx` - 图像选择器组件
- `components/detection-overlay.tsx` - 检测覆盖层组件
- `components/detection-results.tsx` - 检测结果组件
- `features/glass/screens/glass.tsx` - 重构后的主页面

# 笔记编辑页面重构说明

## 功能概述

`note-edit.tsx` 是一个笔记编辑页面，支持：
- ✅ 新建笔记
- ✅ 编辑现有笔记
- ✅ 删除笔记
- ✅ 使用 AsyncStorage 持久化存储

## 重构后的代码结构

### 📁 目录结构

```
types/
  └── note.ts                    # 类型定义和常量

hooks/
  ├── use-note-storage.ts       # 笔记存储逻辑（AsyncStorage 操作）
  └── use-note-editor.ts         # 笔记编辑业务逻辑

components/
  └── note-editor/
      ├── note-editor-header.tsx # 页面头部组件
      ├── note-date-display.tsx  # 日期显示组件
      └── note-input.tsx         # 输入框组件

app/
  └── note-edit.tsx              # 主页面（仅 UI 组合）
```

### 🔧 各文件职责

#### 1. `types/note.ts`
- 定义 `Note` 接口
- 定义存储键常量 `NOTE_STORAGE_KEY`
- 统一类型管理，避免重复定义

#### 2. `hooks/use-note-storage.ts`
- **职责**：处理所有 AsyncStorage 操作
- **功能**：
  - `loadNotes()` - 加载所有笔记
  - `loadNoteById(id)` - 根据 ID 加载单个笔记
  - `saveNote(note)` - 保存笔记（新建或更新）
  - `deleteNote(id)` - 删除笔记
- **优势**：可复用于其他页面（如 `notebook.tsx`）

#### 3. `hooks/use-note-editor.ts`
- **职责**：笔记编辑页面的业务逻辑
- **功能**：
  - 管理表单状态（title, content, noteDate）
  - 初始化逻辑（加载笔记或设置日期）
  - 保存和删除处理
- **优势**：将业务逻辑与 UI 分离

#### 4. `components/note-editor/`
- **职责**：UI 组件，负责展示和交互
- **组件**：
  - `NoteEditorHeader` - 头部（返回、标题、保存、删除按钮）
  - `NoteDateDisplay` - 日期显示
  - `NoteInput` - 输入框（支持标题和内容两种模式）
- **优势**：组件可复用，易于测试和维护

#### 5. `app/note-edit.tsx`
- **职责**：页面入口，组合所有组件和 hooks
- **代码量**：从 285 行减少到约 60 行
- **优势**：清晰简洁，易于理解

## 重构优势

### ✅ 代码复用
- `use-note-storage.ts` 可以在 `notebook.tsx` 中复用
- 组件可以在其他页面复用

### ✅ 可维护性
- 职责分离清晰
- 每个文件只负责一个功能
- 易于定位和修改问题

### ✅ 可测试性
- Hooks 可以独立测试
- 组件可以独立测试
- 业务逻辑与 UI 分离

### ✅ 类型安全
- 统一的类型定义
- TypeScript 类型检查

## 使用示例

### 在其他页面使用存储 Hook

```typescript
import { useNoteStorage } from '@/hooks/use-note-storage';

function MyComponent() {
  const { loadNotes, saveNote } = useNoteStorage();
  
  // 使用存储功能
  const notes = await loadNotes();
}
```

### 复用组件

```typescript
import { NoteInput } from '@/components/note-editor/note-input';

function MyForm() {
  const [title, setTitle] = useState('');
  
  return <NoteInput type="title" value={title} onChangeText={setTitle} />;
}
```

## 后续优化建议

1. **添加日期选择器**：可以添加日期选择功能
2. **添加富文本编辑**：支持格式化文本
3. **添加图片支持**：支持插入图片
4. **添加标签功能**：支持给笔记添加标签
5. **添加搜索功能**：在编辑页面内搜索
6. **添加自动保存**：定时自动保存草稿

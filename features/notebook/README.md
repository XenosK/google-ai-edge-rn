# 笔记功能模块 (Notebook Feature)

## 📁 目录结构

```
features/notebook/
├── types/
│   └── note.ts                    # 类型定义和常量
├── hooks/
│   ├── use-note-storage.ts       # 笔记存储逻辑（AsyncStorage 操作）
│   └── use-note-editor.ts         # 笔记编辑业务逻辑
├── components/
│   ├── note-editor-header.tsx    # 编辑页面头部组件
│   ├── note-date-display.tsx     # 日期显示组件
│   └── note-input.tsx            # 输入框组件
├── screens/
│   ├── note-edit.tsx             # 笔记编辑页面
│   └── notebook-list.tsx         # 笔记列表页面
├── index.ts                       # 统一导出
└── README.md                      # 说明文档
```

## 🎯 功能说明

### 页面
- **notebook-list.tsx**: 日历记事本列表页面，显示日历和笔记列表
- **note-edit.tsx**: 笔记编辑页面，支持新建和编辑笔记

### Hooks
- **use-note-storage.ts**: 处理所有 AsyncStorage 操作
  - `loadNotes()` - 加载所有笔记
  - `loadNoteById(id)` - 根据 ID 加载单个笔记
  - `saveNote(note)` - 保存笔记（新建或更新）
  - `deleteNote(id)` - 删除笔记

- **use-note-editor.ts**: 笔记编辑页面的业务逻辑
  - 管理表单状态
  - 初始化逻辑
  - 保存和删除处理

### 组件
- **NoteEditorHeader**: 编辑页面头部（返回、标题、保存、删除按钮）
- **NoteDateDisplay**: 日期显示组件
- **NoteInput**: 输入框组件（支持标题和内容两种模式）

## 📝 使用方式

### 在其他页面中使用

```typescript
// 导入类型
import { Note, NOTE_STORAGE_KEY } from '@/features/notebook';

// 使用存储 Hook
import { useNoteStorage } from '@/features/notebook';

function MyComponent() {
  const { loadNotes, saveNote } = useNoteStorage();
  // ...
}

// 使用组件
import { NoteInput } from '@/features/notebook';

function MyForm() {
  const [title, setTitle] = useState('');
  return <NoteInput type="title" value={title} onChangeText={setTitle} />;
}
```

## 🔗 路由配置

- 列表页: `app/(tabs)/notebook.tsx` → 重新导出 `features/notebook/screens/notebook-list.tsx`
- 编辑页: `app/note-edit.tsx` → 重新导出 `features/notebook/screens/note-edit.tsx`

## ✨ 优势

1. **功能内聚**: 所有笔记相关代码集中在一个模块
2. **易于维护**: 修改笔记功能时只需关注 `features/notebook/`
3. **可复用**: Hooks 和组件可以在其他功能中复用
4. **类型安全**: 统一的类型定义
5. **清晰结构**: 按职责分离（types, hooks, components, screens）

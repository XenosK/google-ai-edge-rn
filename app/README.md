# App 目录结构说明

## 📁 目录结构

```
app/
├── _layout.tsx              # 根布局（配置路由组）
└── (tabs)/                  # Tab 导航路由组
    ├── _layout.tsx          # Tab 布局配置
    ├── index/               # 首页路由组
    │   └── index.tsx        # 首页（路由: /，重新导出 features/home）
    ├── cards/               # 卡片页路由组
    │   └── index.tsx        # 卡片页（路由: /cards，重新导出 features/cards）
    ├── notebook/            # 笔记功能路由组
    │   ├── _layout.tsx      # 笔记路由布局（配置 edit 为 modal）
    │   ├── index.tsx        # 笔记列表页（路由: /notebook）
    │   └── edit.tsx         # 笔记编辑页（路由: /notebook/edit）
    └── reactbitsdemo/       # Glass 演示路由组
        └── index.tsx        # Glass 演示（路由: /reactbitsdemo，重新导出 features/glass）
```

## 🎯 路由说明

### Tab 路由（底部导航栏）
- `/` - 首页（app/(tabs)/index/index.tsx → features/home）
- `/cards` - 卡片页面（app/(tabs)/cards/index.tsx → features/cards）
- `/notebook` - 笔记列表（app/(tabs)/notebook/index.tsx → features/notebook）
- `/reactbitsdemo` - Glass 演示（app/(tabs)/reactbitsdemo/index.tsx → features/glass）

### 笔记功能路由
- `/notebook` - 笔记列表页面
- `/notebook/edit` - 笔记编辑页面（modal 展示）

## 📝 设计原则

### 1. 路由文件（app 目录）
- **职责**：路由入口，文件系统路由
- **内容**：只做重新导出，不包含业务逻辑
- **位置**：必须在 `app` 目录下（Expo Router 要求）

### 2. 功能实现（features 目录）
- **职责**：业务逻辑、组件、hooks、类型定义
- **内容**：完整的功能实现
- **位置**：`features/{feature-name}/`

### 3. 路由组织
- **Tab 路由**：`app/(tabs)/` - 底部导航栏页面
- **功能路由组**：`app/(tabs)/{feature}/` - Tab 下的功能相关路由页面
- **Modal 路由**：在 `_layout.tsx` 中配置 `presentation: 'modal'`

## 🔗 路由映射关系

| 路由路径 | app 文件 | features 实现 | 说明 |
|---------|---------|--------------|------|
| `/` | `app/(tabs)/index/index.tsx` | `features/home/screens/home.tsx` | 首页 |
| `/cards` | `app/(tabs)/cards/index.tsx` | `features/cards/screens/cards.tsx` | 卡片页 |
| `/notebook` | `app/(tabs)/notebook/index.tsx` | `features/notebook/screens/notebook-list.tsx` | 笔记列表 |
| `/notebook/edit` | `app/(tabs)/notebook/edit.tsx` | `features/notebook/screens/note-edit.tsx` | 笔记编辑 |
| `/reactbitsdemo` | `app/(tabs)/reactbitsdemo/index.tsx` | `features/glass/screens/glass.tsx` | Glass 演示 |

## ✨ 优势

1. **清晰的路由结构**：路由文件与功能实现分离
2. **易于维护**：修改功能时只需关注 `features/` 目录
3. **符合 Expo Router 规范**：文件系统路由机制
4. **功能内聚**：相关路由组织在一起（如 `app/(tabs)/notebook/`）
5. **统一结构**：所有 Tab 页面都使用目录结构，便于扩展和维护

# 卡片功能模块 (Cards Feature)

## 📁 目录结构

```
features/cards/
├── components/
│   ├── expandable-card.tsx    # 可展开卡片组件
│   ├── date-display.tsx        # 日期显示组件
│   └── info-card.tsx           # 信息卡片组件
├── hooks/
│   └── use-cards.ts            # 卡片页面业务逻辑
├── types/
│   └── card.ts                 # 类型定义
├── screens/
│   └── cards.tsx               # 卡片页面
├── index.ts                    # 统一导出
└── README.md                   # 说明文档
```

## 🎯 功能说明

卡片页面包含：
- 顶部日期显示
- 两个信息卡片（并排显示）
- 下拉卡片区域（可展开/折叠）

## 📝 使用方式

```typescript
// 导入组件
import { ExpandableCard, InfoCard, DateDisplay } from '@/features/cards';

// 导入 Hook
import { useCards } from '@/features/cards';

// 导入类型
import { ExpandableCardData, InfoCardData } from '@/features/cards';
```

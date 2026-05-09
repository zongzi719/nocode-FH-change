# FS-1 前端

基于 React + TypeScript + Vite 的多维表格前端应用。

## 🚀 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问应用
# http://localhost:5173
```

## 📋 可用命令

```bash
npm run dev          # 启动开发服务器
npm run build        # 构建生产版本
npm run preview      # 预览生产构建
npm run lint         # 运行 ESLint
```

## 🛠️ 技术栈

- **React 18.x** - UI 框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **Tailwind CSS** - 样式框架
- **TanStack Query** - 数据获取和缓存
- **TanStack Table** - 表格组件

## 📁 项目结构

```
frontend/src/
├── components/          # React 组件
│   ├── cells/          # 单元格组件
│   │   ├── editors/    # 编辑器组件
│   │   ├── TextCell.tsx
│   │   ├── NumberCell.tsx
│   │   └── SelectCell.tsx
│   └── table/          # 表格组件
│       ├── DataTable.tsx
│       ├── TableSkeleton.tsx
│       └── TableError.tsx
├── hooks/               # 自定义 Hooks
│   ├── useTableRecords.ts
│   ├── useUpdateRecord.ts
│   └── useCollaboration.ts
├── lib/                 # 工具库
│   └── api/            # API 客户端
│       ├── client.ts
│       ├── types.ts
│       └── records.ts
├── pages/               # 页面组件
│   └── TablePage.tsx
├── App.tsx             # 应用入口
└── main.tsx            # 主入口
```

## 🎯 核心功能

### 单元格即时编辑

- 双击单元格进入编辑模式
- 支持 Text、Number、Select 类型
- 按 Enter 或失焦自动保存
- 按 Escape 取消编辑
- 乐观更新，立即显示修改

### 多人协作

- 实时显示其他用户正在编辑的单元格
- 跨浏览器标签页同步
- 使用 BroadcastChannel API
- 用户切换功能（模拟多用户）

### 数据管理

- TanStack Query 自动缓存
- 乐观更新
- 错误自动回滚
- 分页支持

## 🔧 配置

### API 端点配置

编辑 `src/lib/api/client.ts`：

```typescript
const API_BASE_URL = 'http://localhost:3000';
```

### 开发服务器端口

编辑 `vite.config.ts`：

```typescript
export default defineConfig({
  server: {
    port: 5173,
  },
});
```

## 📚 相关文档

- [项目运行指南](../docs/项目运行指南.md)
- [项目概览](../docs/项目概览.md)
- [功能说明](../docs/功能说明.md)
- [多人协作测试指南](../docs/多人协作测试指南.md)

## 🎨 组件使用示例

### DataTable 组件

```tsx
import { DataTable } from '@/components/table';

<DataTable
  tableId="table-123"
  fields={fields}
  records={records}
  bordered={true}
/>
```

### 自定义 Hooks

```tsx
// 获取表格记录
const { data, isLoading, error } = useTableRecords(tableId);

// 更新记录
const updateMutation = useUpdateRecord(tableId);
updateMutation.mutate({
  recordId: 'record-123',
  data: { fld_name: '新值' }
});

// 协作功能
const { currentUser, switchUser } = useCollaboration();
useCollaborationSync(tableId);
```

## 🐛 常见问题

### 无法连接后端？

确保后端服务正在运行：
```bash
cd ..
npm run start:dev
```

检查 API 端点配置是否正确。

### 热重载不工作？

尝试清除缓存并重启：
```bash
rm -rf node_modules/.vite
npm run dev
```

## 📄 许可证

MIT

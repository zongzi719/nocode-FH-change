# FS-1 多维表格系统

元数据驱动的多维表格系统，类似飞书多维表格（Bitable）或 Airtable。

## 🚀 快速开始

### 5 分钟启动项目

```bash
# 1. 安装依赖
npm install && cd frontend && npm install && cd ..

# 2. 设置数据库
./setup-database.sh

# 3. 初始化数据库
npm run prisma:generate
npm run prisma:migrate

# 4. 启动后端（终端 1）
npm run start:dev

# 5. 启动前端（终端 2）
cd frontend && npm run dev
```

### 访问应用

- **前端应用**: http://localhost:5173
- **API 文档**: http://localhost:3000/api

## 📚 文档

- **[项目运行指南](./docs/项目运行指南.md)** - 详细的安装和运行说明
- **[项目概览](./docs/项目概览.md)** - 项目架构和技术栈
- **[功能说明](./docs/功能说明.md)** - 已实现功能的详细说明
- **[多人协作测试指南](./docs/多人协作测试指南.md)** - 协作功能测试步骤
- **[数据库设计](./database/README.md)** - 数据库表结构说明

## 🎯 核心特性

- ✅ **元数据驱动架构** - 字段定义存储在数据库中，支持动态扩展
- ✅ **20+ 字段类型** - 文本、数字、货币、日期、选择、关联记录等
- ✅ **7 种视图类型** - 表格、看板、日历、画廊、表单、时间线、甘特图
- ✅ **实时协作** - 多用户同时编辑，实时同步
- ✅ **即时编辑** - 双击单元格直接编辑，类似 Excel 体验
- ✅ **复杂过滤** - 支持 13 种过滤操作符和嵌套条件组
- ✅ **乐观更新** - 立即显示修改，后台异步同步

## 🛠️ 技术栈

### 后端
- **框架**: NestJS 10.x
- **ORM**: Prisma 5.x
- **数据库**: PostgreSQL（支持 JSONB）
- **API 文档**: Swagger/OpenAPI 3.0

### 前端
- **框架**: React 18.x + TypeScript
- **构建工具**: Vite
- **样式**: Tailwind CSS
- **状态管理**: TanStack Query

## 📋 常用命令

### 后端命令

```bash
npm run start:dev          # 开发模式（热重载）
npm run build              # 构建生产版本
npm run start:prod         # 运行生产服务器

npm run prisma:generate    # 生成 Prisma Client
npm run prisma:migrate     # 运行数据库迁移
npm run prisma:studio      # 打开数据库可视化工具

npm run test               # 运行测试
npm run lint               # 代码检查
npm run format             # 代码格式化
```

### 前端命令

```bash
cd frontend
npm run dev                # 启动开发服务器
npm run build              # 构建生产版本
npm run preview            # 预览生产构建
npm run lint               # 代码检查
```

## 📖 API 文档

启动后端服务后，访问 Swagger 文档：http://localhost:3000/api

主要 API 模块：
- **Tables** - 表格管理
- **Fields** - 字段管理
- **Views** - 视图管理
- **Records** - 记录管理（核心）

## 🎨 项目结构

```
FS-1/
├── src/                    # 后端源代码
│   ├── modules/           # 业务模块
│   │   ├── tables/       # 表格管理
│   │   ├── fields/       # 字段管理
│   │   ├── views/        # 视图管理
│   │   ├── records/      # 记录管理
│   │   └── prisma/       # 数据库服务
│   └── main.ts           # 应用入口
├── database/              # 数据库相关
│   ├── schema.prisma     # Prisma Schema
│   └── migrations/       # 数据库迁移
├── frontend/              # 前端源代码
│   ├── src/
│   │   ├── components/   # React 组件
│   │   ├── hooks/        # 自定义 Hooks
│   │   ├── lib/          # 工具库
│   │   └── pages/        # 页面组件
│   └── package.json
├── docs/                  # 文档目录
├── test/                  # 测试文件
└── README.md             # 本文件
```

## 🔍 核心概念

### Field ID 绑定

所有记录数据使用 `field_id` 作为 Key，而不是字段名：

```json
{
  "data": {
    "fld_123": "张三",
    "fld_456": 15800.50
  },
  "_fields": [
    {"id": "fld_123", "name": "客户姓名", "type": "text"},
    {"id": "fld_456", "name": "订单金额", "type": "currency"}
  ]
}
```

**优势**：字段名修改时无需更新所有记录，性能从 O(n) 降到 O(1)。

### 元数据驱动

- 字段定义存储在 `Fields` 表中
- 查询记录时动态获取字段定义
- 支持灵活的字段类型扩展

### JSONB 存储

- 记录数据存储在 PostgreSQL 的 JSONB 字段中
- 无需 ALTER TABLE 即可添加新字段
- 支持 GIN 索引加速查询

## 🐛 常见问题

### 数据库连接失败？

确保 PostgreSQL 服务正在运行：
```bash
brew services start postgresql@16
```

检查 `.env` 文件中的 `DATABASE_URL` 配置。

### 端口被占用？

修改端口配置：
- 后端：修改 `.env` 中的 `PORT`
- 前端：修改 `frontend/vite.config.ts` 中的 `server.port`

### 更多问题？

查看 [项目运行指南](./docs/项目运行指南.md) 的常见问题部分。

## 📄 许可证

MIT

---

**开始使用吧！** 🚀 如有问题，请查看 [docs](./docs/) 目录中的详细文档。

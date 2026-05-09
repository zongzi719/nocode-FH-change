# CLAUDE.md

本文件为 Claude Code (claude.ai/code) 提供在此代码库中工作时的指导说明。

## ⚠️ 重要规则

**所有回答必须使用中文**。无论用户使用什么语言提问，Claude 的回答都应该使用中文，除非用户明确要求使用其他语言。

## 项目概述

这是一个元数据驱动的多维表格系统（类似飞书多维表格/Airtable），包含：
- **后端**：NestJS 10.x + Prisma ORM
- **前端**：React + TypeScript + Vite（位于 `/frontend` 目录）
- **数据库**：PostgreSQL，使用 JSONB 实现灵活的记录存储

## 开发命令

### 后端（根目录）
```bash
# 开发模式（热重载）
npm run start:dev

# 构建生产版本
npm run build

# 运行生产服务器
npm run start:prod

# 数据库操作
npm run prisma:generate      # Schema 变更后生成 Prisma Client
npm run prisma:migrate       # 运行数据库迁移
npm run prisma:studio        # 打开 Prisma Studio（数据库 GUI）

# 测试
npm run test                 # 运行单元测试
npm run test:cov             # 运行测试覆盖率
npm run test:e2e             # 运行端到端测试

# 代码质量
npm run lint                 # 运行 ESLint
npm run format               # 使用 Prettier 格式化代码
```

### 前端（/frontend 目录）
```bash
cd frontend
npm run dev                  # 启动开发服务器
npm run build                # 构建生产版本
npm run preview              # 预览生产构建
npm run lint                 # 运行 ESLint
```

### 数据库设置
```bash
# 初始化设置
./setup-database.sh          # 运行数据库设置脚本
```

## 架构设计

### 后端模块结构
后端遵循 NestJS 模块化架构，位于 `src/modules/` 目录：

- **tables/** - 表格管理（多维表格的 CRUD）
- **fields/** - 字段定义（动态类型的列模式）
- **views/** - 视图配置（表格、看板、日历、画廊等）
- **records/** - 记录 CRUD，使用元数据驱动的查询
- **prisma/** - 数据库服务封装

### 核心概念：元数据驱动架构

**关键**：本系统使用元数据驱动方式，字段定义存储在数据库（`Fields` 表）中，而非硬编码。

1. **Field ID 绑定**：所有记录数据的键使用 `field_id`（如 `fld_123`），而不是字段名（如"客户姓名"）
   - 原因：字段名可能变更，但 ID 保持稳定
   - 性能：字段名变更时查找从 O(n) 降到 O(1)
   - 响应示例：
     ```json
     {
       "data": {
         "fld_123": "张三",
         "fld_456": 15800.50
       },
       "_fields": [
         {"id": "fld_123", "name": "客户姓名", "type": "text"}
       ]
     }
     ```

2. **JSONB 存储**：记录使用 PostgreSQL 的 JSONB 实现灵活模式
   - 存储在 `Record.data` 列中
   - 允许动态添加字段，无需 ALTER TABLE
   - 支持 GIN 索引用于 JSON 字段查询

3. **动态查询构建**：`query-builder.service.ts` 将 JSON 过滤配置转换为 SQL
   - 支持 13 种过滤操作符（equals、contains、greaterThan 等）
   - 处理嵌套条件组（AND/OR）
   - 基于视图的过滤：传递 `viewId` 应用视图的过滤/排序配置

### 核心服务

**Record Service** ([src/modules/records/services/record.service.ts](src/modules/records/services/record.service.ts))：
- `findAll(tableId, viewId?, pagination?)` - 查询记录，可选视图过滤
- `findOne(tableId, id)` - 获取单条记录及字段元数据
- `create(tableId, data)` - 创建记录并验证
- `update(tableId, id, data)` - 更新记录（部分数据）
- `remove(tableId, id, permanent?)` - 软删除/硬删除

**Field Validator Service** ([src/modules/records/services/field-validator.service.ts](src/modules/records/services/field-validator.service.ts))：
- 验证字段存在性、类型、必填字段
- 支持 20+ 种字段类型（text、number、currency、select、link_to_record 等）
- 保护系统字段不被修改

**Query Builder Service** ([src/modules/records/services/query-builder.service.ts](src/modules/records/services/query-builder.service.ts))：
- 将 JSON 过滤条件转换为 PostgreSQL WHERE 子句
- 处理复杂的嵌套条件（AND/OR 组）
- 使用原始 SQL 优化 JSONB 查询性能

**Field Service** ([src/modules/fields/field.service.ts](src/modules/fields/field.service.ts))：
- 字段的增删改查
- 字段类型转换（会清空该字段的所有数据）
- 字段名重复检查
- 系统字段保护

### 数据库模型

[database/schema.prisma](database/schema.prisma) 中的关键模型：
- **Workspace** - 包含多个表格的组织单元
- **Table** - 单个多维表格
- **Field** - 字段定义，带有动态 `props` JSON
- **Record** - 行数据，使用灵活的 `data` JSONB 列
- **View** - 视图配置（表格、看板、日历等）
- **RecordLink** - `link_to_record` 字段类型的关联表（N:M 关系）

### 支持的字段类型

20+ 种字段类型，包括：
- 基础类型：text、long_text、number、currency、percent、rating、checkbox
- 选择类型：select、multi_select
- 日期类型：date、created_time、modified_time
- 用户类型：created_by、modified_by、member
- 高级类型：link_to_record、lookup、formula、attachment、url、email、phone、auto_number、barcode

### 支持的视图类型

7 种视图类型：
- **table**（表格）- 传统电子表格视图
- **kanban**（看板）- 按字段分组的卡片看板
- **calendar**（日历）- 带日期字段的日历
- **gallery**（画廊）- 可视化卡片网格
- **form**（表单）- 数据录入表单
- **timeline**（时间线）- 时间线视图
- **gantt**（甘特图）- 甘特图

## API 文档

运行后端时，Swagger 文档可在 `http://localhost:3000/api` 访问。

## 重要实现细节

### link_to_record 字段类型
关联记录的特殊处理：
```json
{
  "fld_link_contact": {
    "ids": ["contact-1", "contact-2"],
    "previews": [
      {"id": "contact-1", "title": "张三", "avatar": "..."}
    ]
  }
}
```
- 使用 `RecordLink` 关联表实现双向关系
- 存储冗余预览数据以避免 N+1 查询
- 通过 `sourceRecordId`/`targetRecordId` 跟踪双向关系

### 全局验证管道
[main.ts](src/main.ts:10) 配置严格验证：
- `whitelist: true` - 剥离未定义的属性
- `transform: true` - 自动类型转换
- `forbidNonWhitelisted: true` - 拒绝包含未定义属性的请求

### 环境变量
复制 `.env.example` 到 `.env` 并配置：
- `DATABASE_URL` - PostgreSQL 连接字符串
- `PORT` - 后端端口（默认：3000）

## 测试

单元测试位于 `test/` 目录。关键测试文件：
- [test/record.service.spec.ts](test/record.service.spec.ts) - 测试元数据驱动查询、过滤转换、验证和字段 ID 绑定

## 前端

前端是位于 `/frontend` 的 React + TypeScript + Vite 应用：
- 使用 Tailwind CSS 进行样式设计
- 包含基础 UI 组件和布局结构
- 当前有 [TablePage.tsx](frontend/src/pages/TablePage.tsx) 组件
- 支持 24 种字段类型的渲染和编辑
- 实现了字段配置弹窗和字段增删功能

## 常见工作流程

### 添加新字段类型
1. 在 [field.types.ts](src/modules/records/types/field.types.ts) 的 `FieldType` 枚举中添加类型
2. 在 [field-validator.service.ts](src/modules/records/services/field-validator.service.ts) 中添加验证逻辑
3. 在前端创建对应的 Cell 组件
4. 在 [cell-registry.tsx](frontend/src/components/cells/cell-registry.tsx) 中注册组件
5. 更新文档

### 数据库模式变更
1. 修改 `database/schema.prisma`
2. 运行 `npm run prisma:generate`
3. 运行 `npm run prisma:migrate`
4. Prisma Client 会在 `node_modules/.prisma/client` 中自动重新生成

### 运行端到端测试
测试假设：
- 数据库正在运行且可通过 `DATABASE_URL` 访问
- 已应用迁移
- 后端服务器正在运行（或测试自动启动）

## 字段配置功能

### 配置现有字段
1. 鼠标悬停在表头的字段名上
2. 点击出现的 ⚙️ 设置图标
3. 在弹窗中修改字段配置（名称、类型、属性等）
4. 点击"保存"按钮

### 添加新字段
1. 点击工具栏的"添加字段"按钮
2. 在弹窗中配置字段信息
3. 点击"保存"按钮

### 删除字段
1. 打开字段配置弹窗
2. 点击底部的"删除字段"按钮
3. 确认删除

### 字段类型转换
- 在字段配置弹窗中切换字段类型时会显示警告
- 转换后该字段在所有记录中的数据将被清空
- 这是为了保证数据一致性

## 相关文档

详细文档位于 `docs/` 目录：
- [项目运行指南.md](docs/项目运行指南.md) - 如何启动项目
- [项目概览.md](docs/项目概览.md) - 项目架构和技术栈
- [功能说明.md](docs/功能说明.md) - 已实现功能的详细说明
- [字段类型和配置功能说明.md](docs/字段类型和配置功能说明.md) - 字段类型和配置功能
- [多人协作测试指南.md](docs/多人协作测试指南.md) - 协作功能测试步骤

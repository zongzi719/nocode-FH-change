# 多维表格系统 - 核心元数据表结构设计

## 📋 设计概述

这是一套类似飞书多维表格（Bitable）的零代码系统的核心元数据表结构设计，基于 **PostgreSQL + JSONB** 实现，完美支持动态字段、灵活关联、多视图等核心功能。

---

## 🎯 核心设计理念

### 1. **JSONB 灵活存储**
- `records.data` 字段使用 JSONB 存储单元格数据，无需硬编码列
- 支持 GIN 索引，可高效查询 JSONB 内部字段
- 字段动态扩展，无需 ALTER TABLE

### 2. **元数据驱动**
- 所有字段定义存储在 `fields` 表，字段类型通过 `type` 字段区分
- 不同类型字段的特定配置存储在 `props` JSONB 字段

### 3. **双向关联支持**
- 通过 `record_links` 表实现 `link_to_record` 字段类型的 N:M 关系
- 支持正向查询（我关联了谁）和反向查询（谁关联了我）

---

## 🔑 生产级关键细节

### ⭐ 1. **字段唯一标识：Field ID vs Field Name**

在 `records.data` 的 JSONB 中，**Key 必须使用 field_id** 而不是字段名：

```json
// ✅ 正确：使用不变的 field_id 作为 key
{
  "data": {
    "fld_1234567890": "张三",
    "fld_0987654321": 15800.50
  }
}

// ❌ 错误：使用字段名作为 key
{
  "data": {
    "客户姓名": "张三",
    "订单金额": 15800.50
  }
}
```

**为什么？**
- 用户可能随时修改字段名（"姓名" → "客户姓名" → "联系人姓名"）
- 如果用字段名作为 key，每次修改需要遍历所有记录更新 JSONB（性能极差）
- 使用不变的 `field_id`，只需修改 `fields` 表的一条记录（O(1) 复杂度）

### ⭐ 2. **层级关系映射：Record ↔ Field ↔ Table**

`records` 和 `fields` 都必须关联 `table_id`：

```
Table (id: table-1)
  ├── Fields (table_id: table-1)
  │   ├── Field (id: fld-1, name: "客户姓名")
  │   └── Field (id: fld-2, name: "订单金额")
  └── Records (table_id: table-1)
      ├── Record (id: rec-1, data: {"fld-1": "张三", "fld-2": 100})
      └── Record (id: rec-2, data: {"fld-1": "李四", "fld-2": 200})
```

**查询时正确关联**：
```sql
-- 查询某个表格的所有记录及其字段定义
SELECT
  r.id as record_id,
  r.data,
  f.name as field_name,
  f.type as field_type
FROM records r
JOIN fields f ON f.table_id = r.table_id
WHERE r.table_id = 'table-uuid-1'
  AND r.is_deleted = false;
```

### ⭐ 3. **关联字段冗余存储：性能优化的关键**

对于 `link_to_record` 字段类型，**必须在 JSONB 中冗余存储预览信息**：

```json
// ✅ 推荐：存储 ID + 预览信息（性能极佳）
{
  "fld_link_contact": {
    "ids": ["contact-1", "contact-2"],
    "previews": [
      {
        "id": "contact-1",
        "title": "张三",
        "avatar": "https://example.com/avatar1.jpg"
      },
      {
        "id": "contact-2",
        "title": "李四",
        "avatar": "https://example.com/avatar2.jpg"
      }
    ]
  }
}

// ❌ 不推荐：只存储 ID（性能差，N+1 查询问题）
{
  "fld_link_contact": ["contact-1", "contact-2"]
}
```

**为什么需要冗余？**
- **避免 N+1 查询**：渲染 100 行数据，如果只存 ID，需要额外查询 100 次
- **前端即时渲染**：无需等待关联记录查询完成，直接展示预览信息
- **减少数据库负载**：避免频繁的 JOIN 查询

**权衡**：
- ✅ 优点：查询性能极佳（从 O(n) 降到 O(1)）
- ❌ 缺点：需要维护数据一致性（修改关联记录时同步更新预览）

**解决方案**：详见 [BEST_PRACTICES.md](./BEST_PRACTICES.md)

---

## 📊 表结构详解

### 1. **workspaces** - 工作���间表
**角色**：组织管理多张表格，支持团队协作

**字段说明**：
- `id`: 工作空间唯一标识
- `name`: 工作空间名称，如"产品团队"、"市场部"
- `owner_id`: 工作空间拥有者
- `is_deleted`: 软删除标记

**使用场景**：
- 企业或团队创建独立的工作空间
- 不同工作空间隔离数据和权限

---

### 2. **workspace_members** - 工作空间成员表
**角色**：管理工作空间成员及其权限

**字段说明**：
- `workspace_id`: 所属工作空间
- `user_id`: 成员用户 ID
- `role`: 权限角色（owner/admin/editor/viewer）

**使用场景**：
- 控制团队成员对工作空间的访问权限
- 支持多级权限管理

---

### 3. **tables** - 表格定义表（核心）
**角色**：存储用户创建的每一个"多维表格"的基本信息

**字段说明**：
- `id`: 表格唯一标识
- `name`: 表格名称，如"客户管理"、"任务跟踪"
- `workspace_id`: 所属工作空间
- `icon`: 表格图标（emoji）
- `is_archived`: 归档标记

**使用场景**：
- 用户在工作空间中创建多个表格
- 每个表格代表一个业务实体（如客户、订单、任务）

**示例数据**：
```json
{
  "id": "table-uuid-1",
  "name": "客户管理",
  "description": "存储所有客户信息",
  "workspace_id": "workspace-uuid-1",
  "icon": "👤",
  "is_archived": false
}
```

---

### 4. **fields** - 字段定义表（核心）⭐
**角色**：定义表格的列结构，支持动态字段类型

**字段说明**：
- `id`: 字段唯一标识
- `table_id`: 所属表格
- `name`: 字段名称，如"客户名称"、"订单金额"
- `type`: 字段类型（text/number/select/link_to_record 等）
- `props`: 字段配置（JSONB），存储不同类型的特定配置
- `order_position`: 显示顺序
- `is_required`: 是否必填
- `is_system`: 是否系统字段（不可删除）

**使用场景**：
- 用户为表格添加不同类型的列
- 支持多种字段类型：文本、数字、选项、关联记录、公式等

**示例数据**：

**单选字段**：
```json
{
  "id": "field-uuid-1",
  "table_id": "table-uuid-1",
  "name": "客户状态",
  "type": "select",
  "props": {
    "options": [
      {"id": "opt1", "name": "潜在客户", "color": "blue"},
      {"id": "opt2", "name": "正式客户", "color": "green"},
      {"id": "opt3", "name": "流失客户", "color": "red"}
    ]
  }
}
```

**数字字段**：
```json
{
  "id": "field-uuid-2",
  "table_id": "table-uuid-1",
  "name": "订单金额",
  "type": "currency",
  "props": {
    "format": "currency",
    "precision": 2,
    "symbol": "¥"
  }
}
```

**关联记录字段**：
```json
{
  "id": "field-uuid-3",
  "table_id": "table-uuid-1",
  "name": "联系人",
  "type": "link_to_record",
  "props": {
    "foreignTableId": "table-uuid-2",
    "bidirectional": true,
    "relatedFieldId": "field-uuid-4",
    "previewFields": ["field-uuid-name", "field-uuid-avatar"],
    "titleFieldId": "field-uuid-name",
    "coverFieldId": "field-uuid-avatar"
  }
}
```

**公式字段**：
```json
{
  "id": "field-uuid-5",
  "table_id": "table-uuid-1",
  "name": "总金额",
  "type": "formula",
  "props": {
    "expression": "{quantity} * {unit_price}",
    "returnType": "currency"
  }
}
```

---

### 5. **records** - 记录存储表（核心）⭐
**角色**：存储每一行数据，使用 JSONB 灵活存储单元格值

**字段说明**：
- `id`: 记录唯一标识
- `table_id`: 所属表格
- `data`: **核心字段**，JSONB 类型，存储该行所有单元格数据
- `created_by`: 创建人
- `updated_by`: 最后修改人
- `is_deleted`: 软删除标记

**使用场景**：
- 存储表格中的每一行数据
- 支持动态字段，无需修改表结构

**示例数据**：
```json
{
  "id": "record-uuid-1",
  "table_id": "table-uuid-1",
  "data": {
    "field-uuid-1": "正式客户",
    "field-uuid-2": 15800.50,
    "field-uuid-3": {
      "ids": ["contact-uuid-1", "contact-uuid-2"],
      "previews": [
        {
          "id": "contact-uuid-1",
          "title": "张三",
          "avatar": "https://example.com/avatar1.jpg"
        },
        {
          "id": "contact-uuid-2",
          "title": "李四",
          "avatar": "https://example.com/avatar2.jpg"
        }
      ]
    },
    "field-uuid-5": 31601.00
  },
  "created_by": "user-uuid-1",
  "created_at": "2024-01-01T00:00:00Z"
}
```

**查询示例**：

```sql
-- 1. 查询特定字段包含关键词的记录
SELECT * FROM records
WHERE table_id = 'table-uuid-1'
  AND data->>'field-uuid-1' ILIKE '%客户%';

-- 2. 查询数字字段大于某值的记录
SELECT * FROM records
WHERE table_id = 'table-uuid-1'
  AND (data->>'field-uuid-2')::numeric > 10000;

-- 3. 查询关联字段包含特定记录的记录（使用新的数据结构）
SELECT * FROM records
WHERE table_id = 'table-uuid-1'
  AND data->'field-uuid-3'->'ids' @> '["contact-uuid-1"]'::jsonb;

-- 或者查询预览信息中包含特定标题的记录
SELECT * FROM records
WHERE table_id = 'table-uuid-1'
  AND data->'field-uuid-3'->'previews' @> '[{"title": "张三"}]'::jsonb;

-- 4. 聚合查询（计算订单总金额）
SELECT
  SUM((data->>'field-uuid-2')::numeric) as total_amount,
  AVG((data->>'field-uuid-2')::numeric) as avg_amount
FROM records
WHERE table_id = 'table-uuid-1'
  AND is_deleted = false;
```

---

### 6. **views** - 视图定义表
**角色**：存储同一张表格的不同视图配置

**字段说明**：
- `id`: 视图唯一标识
- `table_id`: 所属表格
- `name`: 视图名称，如"我的任务"、"待处理订单"
- `type`: 视图类型（grid/kanban/calendar/gallery/form）
- `props`: 视图配置（JSONB）

**使用场景**：
- 同一张表格支持多种视图展示方式
- 不同视图可以有不同的过滤、排序、列配置

**示例数据**：

**表格视图**：
```json
{
  "id": "view-uuid-1",
  "table_id": "table-uuid-1",
  "name": "所有客户",
  "type": "grid",
  "props": {
    "columns": ["field-uuid-1", "field-uuid-2", "field-uuid-3"],
    "frozenColumnCount": 1,
    "filter": {
      "conditions": [
        {"fieldId": "field-uuid-1", "operator": "isNot", "value": "流失客户"}
      ]
    },
    "sort": [
      {"fieldId": "field-uuid-2", "desc": true}
    ]
  }
}
```

**看板视图**：
```json
{
  "id": "view-uuid-2",
  "table_id": "table-uuid-1",
  "name": "客户看板",
  "type": "kanban",
  "props": {
    "groupBy": "field-uuid-1",
    "cardTitle": "field-uuid-4",
    "cardCover": "field-uuid-6"
  }
}
```

**日历视图**：
```json
{
  "id": "view-uuid-3",
  "table_id": "table-uuid-1",
  "name": "订单日历",
  "type": "calendar",
  "props": {
    "dateField": "field-uuid-7",
    "titleField": "field-uuid-4"
  }
}
```

---

### 7. **record_links** - 关联记录表（核心）⭐
**角色**：支持 `link_to_record` 字段类型的双向关系

**字段说明**：
- `source_table_id`: 源表 ID
- `source_record_id`: 源记录 ID
- `source_field_id`: 源字段 ID（发起关联的字段）
- `target_table_id`: 目标表 ID
- `target_record_id`: 目标记录 ID

**使用场景**：
- 实现跨表关联，如"客户表"关联"联系人表"
- 支持双向查询（客户→联系人，联系人→客户）

**示例数据**：
```json
{
  "id": "link-uuid-1",
  "source_table_id": "table-uuid-1",
  "source_record_id": "record-uuid-1",
  "source_field_id": "field-uuid-3",
  "target_table_id": "table-uuid-2",
  "target_record_id": "record-uuid-5"
}
```

**查询示例**：

```sql
-- 1. 查询某个客户关联的所有联系人（正向查询）
SELECT r.*
FROM records r
JOIN record_links rl ON r.id = rl.target_record_id
WHERE rl.source_record_id = 'record-uuid-1'
  AND rl.source_field_id = 'field-uuid-3';

-- 2. 查询某个联系人被哪些客户关联（反向查询）
SELECT r.*
FROM records r
JOIN record_links rl ON r.id = rl.source_record_id
WHERE rl.target_record_id = 'record-uuid-5'
  AND rl.target_table_id = 'table-uuid-1';

-- 3. 统计某个客户关联的联系人数量
SELECT COUNT(*) as contact_count
FROM record_links
WHERE source_record_id = 'record-uuid-1'
  AND source_field_id = 'field-uuid-3';
```

---

## 🔗 字段类型完整列表

| 类型 | 说明 | props 示例 |
|------|------|------------|
| `text` | 单行文本 | `{"maxLength": 100}` |
| `long_text` | 多行文本 | `{"maxLength": 5000}` |
| `number` | 数字 | `{"precision": 2, "format": "number"}` |
| `currency` | 货币 | `{"precision": 2, "symbol": "¥"}` |
| `percent` | 百分比 | `{"precision": 1, "symbol": "%"}` |
| `rating` | 评分 | `{"max": 5, "icon": "star"}` |
| `select` | 单选 | `{"options": [{"id": "opt1", "name": "选项1", "color": "red"}]}` |
| `multi_select` | 多选 | `{"options": [...]}` |
| `date` | 日期 | `{"format": "YYYY-MM-DD", "includeTime": false}` |
| `created_time` | 创建时间（系统字段） | `{}` |
| `modified_time` | 修改时间（系统字段） | `{}` |
| `created_by` | 创建人（系统字段） | `{}` |
| `modified_by` | 修改人（系统字段） | `{}` |
| `lookup` | 查找引用 | `{"foreignFieldId": "field-uuid", "returnType": "text"}` |
| `formula` | 公式 | `{"expression": "{price} * {quantity}", "returnType": "number"}` |
| `link_to_record` | 关联记录 | `{"foreignTableId": "table-uuid", "bidirectional": true}` |
| `attachment` | 附件 | `{"maxCount": 10, "maxSize": 10485760}` |
| `checkbox` | 复选框 | `{}` |
| `url` | URL | `{}` |
| `email` | 邮箱 | `{}` |
| `phone` | 电话 | `{}` |
| `member` | 成员 | `{"multiple": true}` |
| `auto_number` | 自动编号 | `{"prefix": "CUST-", "start": 1}` |
| `barcode` | 条形码 | `{"type": "qr", "contentField": "field-uuid"}` |

---

## 🚀 核心特性

### 1. **动态字段扩展**
无需 ALTER TABLE，添加字段只需在 `fields` 表插入记录，`records.data` 中新增对应键即可。

### 2. **高效 JSONB 查询**
PostgreSQL 的 GIN 索引支持对 JSONB 内部字段的高效查询：
```sql
CREATE INDEX idx_records_data ON records USING GIN (data);
```

### 3. **双向关联查询**
通过 `record_links` 表实现 N:M 关系，支持正向和反向查询。

### 4. **多视图支持**
同一张表格可以有多种视图（表格、看板、日历等），视图配置独立存储。

### 5. **软删除与归档**
支持软删除（`is_deleted`）和归档（`is_archived`），数据可恢复。

---

## 📁 文件说明

- **schema.prisma**: Prisma ORM Schema 文件，适用于 NestJS + TypeScript 项目
- **schema.sql**: 标准 PostgreSQL DDL，可用于直接创建表结构
- **README.md**: 本文档，详细说明表结构和使用场景

---

## 🔧 使用建议

### 1. **Prisma 用户**
```bash
# 1. 安装 Prisma
npm install prisma @prisma/client

# 2. 生成 Prisma Client
npx prisma generate

# 3. 执行数据库迁移
npx prisma migrate dev --name init

# 4. 打开 Prisma Studio（可视化数据库管理）
npx prisma studio
```

### 2. **SQL 用户**
```bash
# 直接执行 schema.sql 创建表结构
psql -U your_user -d your_database -f database/schema.sql
```

### 3. **NestJS 集成示例**
```typescript
// app.module.ts
import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class AppModule {}

// tables.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class TablesService {
  constructor(private prisma: PrismaService) {}

  async createTable(data: { name: string; workspaceId: string }) {
    return this.prisma.table.create({
      data: {
        name: data.name,
        workspaceId: data.workspaceId,
        createdBy: 'user-uuid', // 从认证上下文获取
      },
    });
  }

  async getRecords(tableId: string) {
    return this.prisma.record.findMany({
      where: { tableId, isDeleted: false },
      orderBy: { createdAt: 'desc' },
    });
  }
}
```

---

## 🎓 总结

这套表结构设计完美支持多维表格的核心功能：
- ✅ 动态字段（JSONB）
- ✅ 跨表关联（record_links）
- ✅ 多视图（views）
- ✅ 灵活查询（GIN 索引）
- ✅ 类型安全（Prisma + TypeScript）

适用于零代码平台、项目管理工具、CRM 系统等场景。

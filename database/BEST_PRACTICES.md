# 多维表格系统 - 关联字段冗余存储最佳实践

## 🎯 问题背景

在多维表格系统中，当字段类型为 `link_to_record` 时，如果只存储关联记录的 ID，会导致：

1. **性能问题**：前端渲染表格时，需要为每个单元格额外查询关联记录的详细信息
2. **N+1 查询**：渲染 100 行数据，每行有 1 个关联字段，就需要 100 次额外查询
3. **用户体验差**：表格加载慢，数据展示延迟

## ✅ 解决方案：冗余存储预览信息

### **方案设计**

在 `records.data` 的 JSONB 中，关联字段不应该只存储 ID 数组，而应该存储包含预览信息的对象：

```json
{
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
  }
}
```

### **数据结构说明**

| 字段 | 类型 | 说明 |
|------|------|------|
| `ids` | `string[]` | 关联记录的 ID 列表（用于精确查询和更新） |
| `previews` | `object[]` | 预览信息数组（用于前端快速渲染） |
| `previews[].id` | `string` | 记录 ID |
| `previews[].title` | `string` | 记录标题（通常是某个字段的值） |
| `previews[].avatar` | `string?` | 记录封面/头像（可选） |

---

## 🔧 实现细节

### **1. 字段配置（fields.props）**

在创建 `link_to_record` 字段时，需要配置哪些字段用于预览：

```json
{
  "id": "field-uuid-3",
  "type": "link_to_record",
  "props": {
    "foreignTableId": "table-uuid-2",
    "bidirectional": true,
    "relatedFieldId": "field-uuid-4",
    // 新增：预览字段配置
    "previewFields": ["field-uuid-name", "field-uuid-avatar"],
    "titleFieldId": "field-uuid-name",      // 用于标题的字段
    "coverFieldId": "field-uuid-avatar"      // 用于封面的字段（可选）
  }
}
```

### **2. 创建关联记录时的数据填充**

当用户为记录添加关联时，后端需要：

```typescript
// 伪代码示例
async function addLinkToRecord(
  sourceRecordId: string,
  sourceFieldId: string,
  targetRecordId: string
) {
  // 1. 获取源字段配置
  const sourceField = await prisma.field.findUnique({
    where: { id: sourceFieldId }
  });

  const { previewFields, titleFieldId, coverFieldId } = sourceField.props;

  // 2. 查询目标记录的预览信息
  const targetRecord = await prisma.record.findUnique({
    where: { id: targetRecordId },
    select: { data: true }
  });

  // 3. 构建预览对象
  const preview = {
    id: targetRecordId,
    title: targetRecord.data[titleFieldId] || '未命名',
    avatar: coverFieldId ? targetRecord.data[coverFieldId] : null
  };

  // 4. 更新源记录的 data 字段
  const sourceRecord = await prisma.record.findUnique({
    where: { id: sourceRecordId }
  });

  const currentData = sourceRecord.data as any;
  const fieldData = currentData[sourceFieldId] || { ids: [], previews: [] };

  fieldData.ids.push(targetRecordId);
  fieldData.previews.push(preview);

  await prisma.record.update({
    where: { id: sourceRecordId },
    data: {
      data: {
        ...currentData,
        [sourceFieldId]: fieldData
      }
    }
  });

  // 5. 在 record_links 表中创建关联关系
  await prisma.recordLink.create({
    data: {
      sourceRecordId,
      sourceFieldId,
      targetRecordId,
      sourceTableId: sourceField.tableId,
      targetTableId: sourceField.props.foreignTableId
    }
  });
}
```

### **3. 更新关联记录时的同步**

当目标记录的预览字段发生变化时，需要同步更新所有引用它的记录：

```typescript
// 伪代码示例
async function updateRecord(recordId: string, data: any) {
  // 1. 更新记录
  const updatedRecord = await prisma.record.update({
    where: { id: recordId },
    data: { data }
  });

  // 2. 检查是否有预览字段发生变化
  const changedPreviewFields = Object.keys(data).filter(key =>
    previewFields.includes(key)
  );

  if (changedPreviewFields.length > 0) {
    // 3. 查找所有引用此记录的关联
    const inboundLinks = await prisma.recordLink.findMany({
      where: { targetRecordId: recordId }
    });

    // 4. 批量更新所有源记录的预览信息
    for (const link of inboundLinks) {
      const sourceRecord = await prisma.record.findUnique({
        where: { id: link.sourceRecordId }
      });

      const fieldData = sourceRecord.data[link.sourceFieldId];
      const previewIndex = fieldData.previews.findIndex(
        p => p.id === recordId
      );

      if (previewIndex !== -1) {
        // 更新预览信息
        fieldData.previews[previewIndex] = {
          id: recordId,
          title: data[titleFieldId] || fieldData.previews[previewIndex].title,
          avatar: coverFieldId ? data[coverFieldId] : fieldData.previews[previewIndex].avatar
        };

        await prisma.record.update({
          where: { id: link.sourceRecordId },
          data: {
            data: {
              ...sourceRecord.data,
              [link.sourceFieldId]: fieldData
            }
          }
        });
      }
    }
  }

  return updatedRecord;
}
```

---

## 🎨 前端渲染示例

### **优化前（N+1 查询问题）**

```typescript
// ❌ 性能差：需要额外查询每个关联记录
async function renderTable(records: Record[]) {
  for (const record of records) {
    const contactIds = record.data['field-uuid-3']; // ["contact-uuid-1", "contact-uuid-2"]

    // 需要额外查询每个联系人的详细信息
    const contacts = await prisma.record.findMany({
      where: { id: { in: contactIds } }
    });

    // 渲染单元格
    console.log(contacts.map(c => c.data['name']).join(', '));
  }
}
```

### **优化后（使用冗余数据）**

```typescript
// ✅ 性能好：直接使用预览信息渲染
async function renderTable(records: Record[]) {
  for (const record of records) {
    const fieldData = record.data['field-uuid-3'];

    // 直接使用预览信息，无需额外查询
    const titles = fieldData.previews.map(p => p.title).join(', ');
    console.log(titles);
  }
}
```

**性能对比**：
- 优化前：100 行数据 = 1 次主查询 + 100 次关联查询
- 优化后：100 行数据 = 1 次主查询（包含所有预览信息）

---

## ⚖️ 权衡与注意事项

### **优点**
1. **查询性能极佳**：前端渲染时无需额外 JOIN
2. **用户体验好**：表格加载快，即时展示
3. **减少数据库负载**：避免 N+1 查询问题

### **缺点**
1. **数据冗余**：预览信息在多处存储
2. **更新复杂度**：修改记录时需要同步更新所有引用
3. **潜在不一致**：如果同步失败，可能导致预览信息过时

### **解决方案**
- **异步更新**：使用消息队列（如 RabbitMQ）处理预览信息同步
- **最终一致性**：允许短暂的预览信息不一致
- **版本控制**：在预览对象中添加 `updatedAt` 字段，前端可检测并刷新

### **更新后的数据结构**

```json
{
  "field-uuid-3": {
    "ids": ["contact-uuid-1", "contact-uuid-2"],
    "previews": [
      {
        "id": "contact-uuid-1",
        "title": "张三",
        "avatar": "https://example.com/avatar1.jpg",
        "updatedAt": "2024-01-01T00:00:00Z"  // 新增：用于检测数据新鲜度
      },
      {
        "id": "contact-uuid-2",
        "title": "李四",
        "avatar": "https://example.com/avatar2.jpg",
        "updatedAt": "2024-01-02T00:00:00Z"
      }
    ]
  }
}
```

---

## 📊 数据一致性保障

### **1. 使用数据库触发器（可选）**

```sql
-- 当目标记录更新时，自动更新所有源记录的预览信息
CREATE OR REPLACE FUNCTION update_link_previews()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE records r
  SET data = jsonb_set(
    r.data,
    ARRAY[rl.source_field_id, 'previews'],
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', r2.id,
          'title', r2.data->>(f.props->>'titleFieldId'),
          'avatar', r2.data->>(f.props->>'coverFieldId'),
          'updatedAt', r2.updated_at
        )
      )
      FROM records r2
      JOIN record_links rl2 ON rl2.target_record_id = r2.id
      JOIN fields f ON f.id = rl.source_field_id
      WHERE rl2.source_record_id = r.id
        AND rl2.source_field_id = rl.source_field_id
    )
  )
  FROM record_links rl
  WHERE rl.target_record_id = NEW.id
    AND r.id = rl.source_record_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_link_previews
AFTER UPDATE ON records
FOR EACH ROW
EXECUTE FUNCTION update_link_previews();
```

### **2. 使用事件驱动架构**

```typescript
// 记录更新时发布事件
eventBus.publish('record.updated', {
  recordId,
  changedFields: Object.keys(data)
});

// 订阅事件并更新预览信息
eventBus.subscribe('record.updated', async ({ recordId, changedFields }) => {
  await updateLinkPreviews(recordId, changedFields);
});
```

---

## 🎯 其他字段类型的优化

类似地，其他需要跨表查询的字段也可以使用冗余存储：

### **1. Lookup 字段（查找引用）**

```json
{
  "field-uuid-lookup": {
    "foreignRecordId": "record-uuid-1",
    "value": "张三",  // 冗余存储查找的值
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

### **2. Member 字段（成员）**

```json
{
  "field-uuid-member": {
    "userIds": ["user-uuid-1", "user-uuid-2"],
    "previews": [
      {
        "id": "user-uuid-1",
        "name": "张三",
        "avatar": "https://example.com/avatar1.jpg"
      },
      {
        "id": "user-uuid-2",
        "name": "李四",
        "avatar": "https://example.com/avatar2.jpg"
      }
    ]
  }
}
```

---

## 📝 总结

| 方面 | 只存储 ID | 冗余存储预览信息 |
|------|-----------|------------------|
| **查询性能** | ❌ 差（N+1 查询） | ✅ 优秀 |
| **数据一致性** | ✅ 简单 | ❌ 复杂（需要同步） |
| **存储空间** | ✅ 小 | ❌ 大 |
| **用户体验** | ❌ 加载慢 | ✅ 即时展示 |
| **适用场景** | 数据仓库、报表 | 交互式应用 |

**推荐**：对于**飞书级**的多维表格系统，强烈建议使用**冗余存储预览信息**的方案，并通过事件驱动架构保障数据一致性。

---

## 🔄 更新日志

- 2024-01-08: 初始版本，定义关联字段冗余存储规范
- 后续可根据实际需求补充其他字段类型的优化方案

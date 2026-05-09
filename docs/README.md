# 文档索引

本目录包含 FS-1 多维表格系统的所有文档。

## 📚 快速导航

### 新手入门

1. **[项目运行指南](./项目运行指南.md)** ⭐
   - 如何安装和启动项目
   - 数据库配置
   - 常见问题解决

2. **[项目概览](./项目概览.md)**
   - 项目架构和设计理念
   - 技术栈说明
   - 核心概念解释

3. **[功能说明](./功能说明.md)**
   - 已实现功能的详细说明
   - API 使用示例
   - 功能测试指南

### 功能测试

4. **[多人协作测试指南](./多人协作测试指南.md)**
   - 协作功能测试步骤
   - 跨标签页同步测试
   - 视觉效果检查清单

### 技术文档

5. **[数据库设置指南](./DATABASE_SETUP.md)**
   - 三种数据库设置方案
   - PostgreSQL 安装和配置
   - 常见数据库问题

6. **[RecordService 实现文档](./RECORD_SERVICE_IMPLEMENTATION.md)**
   - 记录服务的详细实现
   - 元数据驱动架构
   - API 端点说明

7. **[Swagger 集成文档](./SWAGGER_INTEGRATION.md)**
   - API 文档配置
   - Swagger UI 使用

### 数据库文档

8. **[数据库设计](../database/README.md)**
   - 数据库表结构
   - Prisma Schema 说明
   - 索引和优化

9. **[数据库最佳实践](../database/BEST_PRACTICES.md)**
   - 关联字段使用指南
   - 性能优化建议

10. **[数据库审计报告](../database/AUDIT_REPORT.md)**
    - 数据库设计审计
    - 改进建议

### 前端文档

11. **[前端 README](../frontend/README.md)**
    - 前端项目说明
    - 组件使用示例
    - 开发指南

## 📖 文档分类

### 按用户角色

**开发者**：
- [项目运行指南](./项目运行指南.md)
- [项目概览](./项目概览.md)
- [RecordService 实现文档](./RECORD_SERVICE_IMPLEMENTATION.md)
- [数据库设计](../database/README.md)

**测试人员**：
- [功能说明](./功能说明.md)
- [多人协作测试指南](./多人协作测试指南.md)

**运维人员**：
- [数据库设置指南](./DATABASE_SETUP.md)
- [数据库最佳实践](../database/BEST_PRACTICES.md)

**产品经理**：
- [项目概览](./项目概览.md)
- [功能说明](./功能说明.md)

### 按主题

**架构设计**：
- [项目概览](./项目概览.md)
- [RecordService 实现文档](./RECORD_SERVICE_IMPLEMENTATION.md)
- [数据库设计](../database/README.md)

**功能实现**：
- [功能说明](./功能说明.md)
- [多人协作测试指南](./多人协作测试指南.md)

**部署运维**：
- [项目运行指南](./项目运行指南.md)
- [数据库设置指南](./DATABASE_SETUP.md)

**API 文档**：
- [Swagger 集成文档](./SWAGGER_INTEGRATION.md)
- [RecordService 实现文档](./RECORD_SERVICE_IMPLEMENTATION.md)

## 🔍 快速查找

### 我想...

- **启动项目** → [项目运行指南](./项目运行指南.md)
- **了解架构** → [项目概览](./项目概览.md)
- **查看功能** → [功能说明](./功能说明.md)
- **测试协作** → [多人协作测试指南](./多人协作测试指南.md)
- **配置数据库** → [数据库设置指南](./DATABASE_SETUP.md)
- **查看 API** → 启动后端后访问 http://localhost:3000/api
- **了解数据库** → [数据库设计](../database/README.md)
- **开发前端** → [前端 README](../frontend/README.md)

## 📝 文档维护

### 文档更新原则

1. **保持简洁** - 避免冗余信息
2. **使用中文** - 所有文档使用中文编写
3. **及时更新** - 功能变更时同步更新文档
4. **示例丰富** - 提供充足的代码示例

### 文档结构

```
docs/
├── README.md                          # 本文件（文档索引）
├── 项目运行指南.md                    # 快速开始
├── 项目概览.md                        # 架构设计
├── 功能说明.md                        # 功能详解
├── 多人协作测试指南.md                # 测试指南
├── DATABASE_SETUP.md                  # 数据库设置
├── RECORD_SERVICE_IMPLEMENTATION.md   # 技术实现
└── SWAGGER_INTEGRATION.md             # API 文档
```

## 🎯 推荐阅读顺序

### 第一次使用

1. [项目运行指南](./项目运行指南.md) - 启动项目
2. [项目概览](./项目概览.md) - 了解架构
3. [功能说明](./功能说明.md) - 熟悉功能

### 深入开发

1. [RecordService 实现文档](./RECORD_SERVICE_IMPLEMENTATION.md) - 核心服务
2. [数据库设计](../database/README.md) - 数据模型
3. [前端 README](../frontend/README.md) - 前端开发

### 测试部署

1. [多人协作测试指南](./多人协作测试指南.md) - 功能测试
2. [数据库设置指南](./DATABASE_SETUP.md) - 环境配置
3. [数据库最佳实践](../database/BEST_PRACTICES.md) - 优化建议

---

**开始探索吧！** 🚀 如有疑问，请先查看 [项目运行指南](./项目运行指南.md)。

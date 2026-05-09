# 数据库设置指南

## 🎯 三种方案供你选择

### **方案 1: 使用自动化脚本** (最简单) ⭐

我已经为你创建了一个自动化设置脚本。在项目根目录运行：

```bash
./setup-database.sh
```

这个脚本会：
- ✅ 检查 PostgreSQL 是否已安装
- ✅ 启动 PostgreSQL 服务
- ✅ 创建数据库 `fs1_db`
- ✅ 更新 `.env` 文件中的数据库连接信息

**如果 PostgreSQL 未安装**，脚本会提示你先安装。

---

### **方案 2: 手动安装和设置** (推荐用于生产环境)

#### 步骤 1: 安装 PostgreSQL

```bash
brew install postgresql@16
```

#### 步骤 2: 启动 PostgreSQL 服务

```bash
brew services start postgresql@16
```

#### 步骤 3: 创建数据库

```bash
# 使用当前用户创建数据库
createdb fs1_db
```

#### 步骤 4: 更新 `.env` 文件

编辑 `.env` 文���，修改 `DATABASE_URL`：

```bash
# 使用当前系统用户
DATABASE_URL="postgresql://YOUR_USERNAME@localhost:5432/fs1_db?schema=public"

# 或者创建专用用户（更安全）
DATABASE_URL="postgresql://fs1_user:fs1_password@localhost:5432/fs1_db?schema=public"
```

如果要创建专用用户：

```bash
# 创建数据库用户
psql -d postgres << EOF
CREATE USER fs1_user WITH PASSWORD 'fs1_password';
CREATE DATABASE fs1_db OWNER fs1_user;
GRANT ALL PRIVILEGES ON DATABASE fs1_db TO fs1_user;
EOF
```

---

### **方案 3: 使用 Docker** (最快，适合开发)

如果你有 Docker，这是最快的方式：

```bash
# 运行 PostgreSQL 容器
docker run --name fs1-postgres \
  -e POSTGRES_DB=fs1_db \
  -e POSTGRES_USER=fs1_user \
  -e POSTGRES_PASSWORD=fs1_password \
  -p 5432:5432 \
  --restart unless-stopped \
  -d postgres:16-alpine

# 更新 .env 文件
# DATABASE_URL="postgresql://fs1_user:fs1_password@localhost:5432/fs1_db?schema=public"
```

**Docker 常用命令：**

```bash
# 查看容器日志
docker logs -f fs1-postgres

# 停止容器
docker stop fs1-postgres

# 启动容器
docker start fs1-postgres

# 删除容器
docker rm -f fs1-postgres
```

---

## 📋 完成设置后的步骤

### 1. 运行数据库迁移

创建数据库后，需要运行 Prisma 迁移来创建表结构：

```bash
# 生成 Prisma Client（如果还没有生成）
npx prisma generate --schema=./database/schema.prisma

# 运行数据库迁移
npx prisma migrate dev --name init --schema=./database/schema.prisma
```

**预期输出：**

```
Environment variables loaded from .env
Prisma schema loaded from database/schema.prisma

✔ Generated Prisma Client (5.22.0)
✔ Introspected 3 tables and 5 indexes
✨ The following migration(s) have been created and applied from new schema changes:

migrations/
  └─ 20240108000000_init/
    └─ migration.sql

🚀 Migration completed successfully!
```

### 2. 重启开发服务器

数据库迁移完成后，开发服务器会自动重新连接数据库：

```bash
# 如果服务器正在运行，它会自动检测到数据库连接成功
# 你会在日志中看到：
# [PrismaService] Database connected successfully
```

### 3. 验证数据库连接

访问 Swagger 文档：http://localhost:3000/api

测试以下接口：

1. **创建表格**
   ```http
   POST /tables
   Content-Type: application/json

   {
     "name": "客户管理",
     "description": "客户信息管理表",
     "icon": "👥",
     "workspaceId": "ws-123"
   }
   ```

2. **查询表格列表**
   ```http
   GET /tables
   ```

如果返回真实的数据，说明数据库连接成功！

---

## 🔍 常见问题

### Q1: PostgreSQL 服务启动失败？

```bash
# 检查 PostgreSQL 状态
brew services list

# 查看错误日志
tail -f /opt/homebrew/var/postgresql@16/server.log

# 重启服务
brew services restart postgresql@16
```

### Q2: 数据库连接被拒绝？

确保 `.env` 文件中的 `DATABASE_URL` 正确：

```bash
# 格式：postgresql://用户名:密码@主机:端口/数据库名?schema=public
DATABASE_URL="postgresql://YOUR_USERNAME@localhost:5432/fs1_db?schema=public"
```

### Q3: Prisma 迁移失败？

```bash
# 重置数据库（⚠️ 会删除所有数据）
npx prisma migrate reset --schema=./database/schema.prisma

# 或者手动删除数据库重新创建
dropdb fs1_db
createdb fs1_db
npx prisma migrate dev --name init --schema=./database/schema.prisma
```

### Q4: 端口 5432 被占用？

```bash
# 查看占用端口的进程
lsof -i :5432

# 更改 .env 中的端口
DATABASE_URL="postgresql://user@localhost:5433/fs1_db?schema=public"
```

---

## 🎉 快速开始总结

**最快速的方式（5 分钟完成）：**

```bash
# 1. 运行自动化脚本
./setup-database.sh

# 2. 运行数据库迁移
npx prisma migrate dev --name init --schema=./database/schema.prisma

# 3. 访问 Swagger 文档测试
open http://localhost:3000/api
```

**就这么简单！** 🚀

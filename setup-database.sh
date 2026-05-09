#!/bin/bash

echo "🚀 开始设置 PostgreSQL 数据库..."

# 检查 PostgreSQL 是否已安装
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL 未安装"
    echo ""
    echo "请先安装 PostgreSQL："
    echo "  brew install postgresql@16"
    echo ""
    echo "或者使用 Docker："
    echo "  docker run --name fs1-postgres \\"
    echo "    -e POSTGRES_DB=fs1_db \\"
    echo "    -e POSTGRES_USER=fs1_user \\"
    echo "    -e POSTGRES_PASSWORD=fs1_password \\"
    echo "    -p 5432:5432 \\"
    echo "    -d postgres:16-alpine"
    exit 1
fi

echo "✅ PostgreSQL 已安装"

# 检查 PostgreSQL 服务是否运行
if ! brew services list | grep postgresql | grep started > /dev/null; then
    echo "🔄 启动 PostgreSQL 服务..."
    brew services start postgresql@16
    sleep 3
fi

echo "✅ PostgreSQL 服务已启动"

# 创建数据库
echo "📦 创建数据库 fs1_db..."
if createdb fs1_db 2>/dev/null; then
    echo "✅ 数据库创建成功"
else
    echo "⚠️  数据库可能已存在"
fi

# 更新 .env 文件
echo "📝 更新 .env 文件..."
if [ -f .env ]; then
    # 备份原 .env 文件
    cp .env .env.backup

    # 更新 DATABASE_URL
    if grep -q "^DATABASE_URL=" .env; then
        sed -i '' 's|^DATABASE_URL=.*|DATABASE_URL="postgresql://'$USER'@localhost:5432/fs1_db?schema=public"|' .env
    else
        echo 'DATABASE_URL="postgresql://'$USER'@localhost:5432/fs1_db?schema=public"' >> .env
    fi

    echo "✅ .env 文件已更新"
    echo ""
    echo "📋 数据库连接信息："
    cat .env | grep DATABASE_URL
else
    echo "❌ .env 文件不存在"
    exit 1
fi

echo ""
echo "🎉 数据库设置完成！"
echo ""
echo "下一步："
echo "  1. 运行数据库迁移：npm run prisma:migrate"
echo "  2. 重启开发服务器：npm run start:dev"

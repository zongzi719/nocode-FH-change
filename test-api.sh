#!/bin/bash

# API 联调测试脚本
# 用于快速验证后端 API 是否可用

echo "🔍 开始测试后端 API 连接..."
echo ""

# 配置
API_BASE_URL="http://localhost:3000/api"
TABLE_ID="${1:-test-table-1}"  # 使用第一个参数作为表格 ID，默认为 test-table-1

# 颜色输出
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 测试 1: 检查后端服务是否运行
echo "📡 测试 1: 检查后端服务"
if curl -s --head "${API_BASE_URL%/api}" | head -n 1 | grep "HTTP" > /dev/null; then
    echo -e "${GREEN}✓ 后端服务运行正常${NC}"
else
    echo -e "${RED}✗ 后端服务未运行${NC}"
    echo "请先启动后端服务: npm run start:dev"
    exit 1
fi
echo ""

# 测试 2: 获取记录列表
echo "📊 测试 2: 获取记录列表"
RESPONSE=$(curl -s -w "\n%{http_code}" "${API_BASE_URL}/tables/${TABLE_ID}/records?page=1&pageSize=5")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -eq 200 ]; then
    echo -e "${GREEN}✓ API 请求成功 (200 OK)${NC}"

    # 解析 JSON（如果系统有 jq）
    if command -v jq &> /dev/null; then
        TOTAL=$(echo "$BODY" | jq '.total')
        RECORD_COUNT=$(echo "$BODY" | jq '.records | length')

        echo "  总记录数: $TOTAL"
        echo "  返回记录数: $RECORD_COUNT"

        if [ "$RECORD_COUNT" -gt 0 ]; then
            echo -e "${GREEN}✓ 有数据返回${NC}"

            # 显示第一条记录的字段
            FIRST_RECORD=$(echo "$BODY" | jq '.records[0]')
            FIELD_COUNT=$(echo "$FIRST_RECORD" | jq '._fields | length')
            echo "  字段数量: $FIELD_COUNT"

            # 显示字段列表
            echo "  字段列表:"
            echo "$FIRST_RECORD" | jq -r '._fields[] | "    - \(.name) (\(.type))"'
        else
            echo -e "${YELLOW}⚠ 表格中没有数据${NC}"
            echo "请使用 Prisma Studio 添加测试数据: npm run prisma:studio"
        fi
    else
        echo "  (安装 jq 可以看到更详细的��息: brew install jq)"
    fi
else
    echo -e "${RED}✗ API 请求失败 ($HTTP_CODE)${NC}"
    echo "响应内容:"
    echo "$BODY" | head -n 5
    echo ""
    echo "可能的原因:"
    echo "1. 表格 ID 不正确: $TABLE_ID"
    echo "2. 数据库中没有该表格"
    echo "3. 数据库连接失败"
    echo ""
    echo "建议:"
    echo "1. 检查表格 ID: npm run prisma:studio"
    echo "2. 查看后端日志"
fi
echo ""

# 测试 3: 检查响应时间
echo "⏱️  测试 3: 检查响应时间"
START_TIME=$(date +%s%N)
curl -s "${API_BASE_URL}/tables/${TABLE_ID}/records?page=1&pageSize=1" > /dev/null
END_TIME=$(date +%s%N)
ELAPSED=$((($END_TIME - $START_TIME) / 1000000))  # 转换为毫秒

echo "响应时间: ${ELAPSED}ms"

if [ $ELAPSED -lt 500 ]; then
    echo -e "${GREEN}✓ 响应速度优秀${NC}"
elif [ $ELAPSED -lt 1000 ]; then
    echo -e "${YELLOW}⚠ 响应速度一般${NC}"
else
    echo -e "${RED}✗ 响应速度较慢${NC}"
fi
echo ""

echo "🎉 测试完成！"
echo ""
echo "如果所有测试都通过，可以启动前端进行联调:"
echo "  cd frontend && npm run dev"
echo ""
echo "然后在浏览器中打开: http://localhost:5173"

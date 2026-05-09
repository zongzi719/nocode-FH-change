-- ============================================
-- 多维表格（Bitable）核心元数据表结构
-- 基于 PostgreSQL + JSONB 设计
-- ============================================

-- ============================================
-- 1. WORKSPACES 表 - 工作空间
-- 角色：组织管理多张表格，支持团队协作
-- ============================================
CREATE TABLE workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    owner_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_workspaces_owner ON workspaces(owner_id);

-- ============================================
-- 2. WORKSPACE_MEMBERS 表 - 工作空间成员
-- 角色：管理工作空间成员及其权限
-- ============================================
CREATE TABLE workspace_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    role VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    UNIQUE(workspace_id, user_id)
);

CREATE INDEX idx_workspace_members_user ON workspace_members(user_id);

-- ============================================
-- 3. TABLES 表 - 表格定义（核心）
-- 角色：存储用户创建的每一个"多维表格"的基本信息
-- ============================================
CREATE TABLE tables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- 扩展字段
    icon VARCHAR(50),
    is_archived BOOLEAN DEFAULT FALSE,
    is_deleted BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_tables_workspace ON tables(workspace_id);
CREATE INDEX idx_tables_created_by ON tables(created_by);

-- ============================================
-- 4. FIELDS 表 - 字段定义（核心）
-- 角色：定义表格的列结构，支持动态字段类型
-- ============================================
CREATE TABLE fields (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_id UUID NOT NULL REFERENCES tables(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    description TEXT,

    -- 字段序号（控制列显示顺序）
    order_position INTEGER NOT NULL DEFAULT 0,

    -- 字段配置（JSONB 存储不同类型的特定配置）
    props JSONB DEFAULT '{}',

    -- 字段约束
    is_required BOOLEAN DEFAULT FALSE,
    is_unique BOOLEAN DEFAULT FALSE,

    -- 系统字段（如创建时间、修改时间）不可删除
    is_system BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_fields_table_id ON fields(table_id);
CREATE INDEX idx_fields_type ON fields(type);

-- ============================================
-- 5. RECORDS 表 - 记录存储（核心）
-- 角色：存储每一行数据，使用 JSONB 灵活存储单元格值
-- ============================================
CREATE TABLE records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_id UUID NOT NULL REFERENCES tables(id) ON DELETE CASCADE,

    -- 核心：用 JSONB 存储该行所有单元格的数据
    data JSONB DEFAULT '{}',

    -- 元数据
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- 软删除
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- 关键索引：GIN 索引支持 JSONB 内部查询
CREATE INDEX idx_records_table_id ON records(table_id);
CREATE INDEX idx_records_data ON records USING GIN (data);
CREATE INDEX idx_records_created_by ON records(created_by);

-- ============================================
-- 6. VIEWS 表 - 视图定义
-- 角色：存储同一张表格的不同视图配置
-- ============================================
CREATE TABLE views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_id UUID NOT NULL REFERENCES tables(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'grid',

    -- 视图配置（JSONB 存储）
    props JSONB DEFAULT '{}',

    -- 视图个性化设置
    is_default BOOLEAN DEFAULT FALSE,
    is_locked BOOLEAN DEFAULT FALSE,
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_views_table_id ON views(table_id);
CREATE INDEX idx_views_type ON views(type);

-- ============================================
-- 7. RECORD_LINKS 表 - 关联记录
-- 角色：支持 link_to_record 字段类型的双向关系
-- ============================================
CREATE TABLE record_links (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- 源记录
    source_table_id UUID NOT NULL REFERENCES tables(id) ON DELETE CASCADE,
    source_record_id UUID NOT NULL REFERENCES records(id) ON DELETE CASCADE,
    source_field_id UUID NOT NULL REFERENCES fields(id) ON DELETE CASCADE,

    -- 目标记录
    target_table_id UUID NOT NULL REFERENCES tables(id) ON DELETE CASCADE,
    target_record_id UUID NOT NULL REFERENCES records(id) ON DELETE CASCADE,

    -- 关联元数据
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- 防止重复关联
    UNIQUE(source_record_id, source_field_id, target_record_id)
);

-- 双向查询支持
CREATE INDEX idx_record_links_source ON record_links(source_record_id, source_field_id);
CREATE INDEX idx_record_links_target ON record_links(target_record_id, target_table_id);
CREATE INDEX idx_record_links_source_table ON record_links(source_table_id);
CREATE INDEX idx_record_links_target_table ON record_links(target_table_id);

-- ============================================
-- 注释：字段类型（field.type）枚举值
-- ============================================
COMMENT ON COLUMN fields.type IS '
字段类型枚举：
- text: 单行文本
- long_text: 多行文本
- number: 数字
- currency: 货币
- percent: 百分比
- rating: 评分
- select: 单选
- multi_select: 多选
- date: 日期
- created_time: 创建时间
- modified_time: 修改时间
- created_by: 创建人
- modified_by: 修改人
- lookup: 查找引用
- formula: 公式
- link_to_record: 关联记录
- attachment: 附件
- checkbox: 复选框
- url: URL
- email: 邮箱
- phone: 电话
- member: 成员
- auto_number: 自动编号
- barcode: 条形码
';

-- ============================================
-- 查询示例：如何在 JSONB 字段上建立高效查询
-- ============================================

-- 示例1：查询特定字段的值包含关键词的记录
-- SELECT * FROM records
-- WHERE table_id = 'table-uuid'
--   AND data->>'field-uuid' ILIKE '%关键词%';

-- 示例2：查询数字字段大于某值的记录
-- SELECT * FROM records
-- WHERE table_id = 'table-uuid'
--   AND (data->>'field-uuid')::numeric > 100;

-- 示例3：查询多选字段包含特定选项的记录
-- SELECT * FROM records
-- WHERE table_id = 'table-uuid'
--   AND data->>'field-uuid' @> '["option-id"]';

-- 示例4：查询关联记录（通过 record_links 表）
-- SELECT r.* FROM records r
-- JOIN record_links rl ON r.id = rl.target_record_id
-- WHERE rl.source_record_id = 'record-uuid'
--   AND rl.source_field_id = 'field-uuid';

-- 示例5：聚合查询（计算某个数字字段的总和）
-- SELECT SUM((data->>'field-uuid')::numeric) as total
-- FROM records
-- WHERE table_id = 'table-uuid'
--   AND is_deleted = false;

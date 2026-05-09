import { DataTable, TableSkeleton, TableError } from '@/components/table';
import { useTableRecords, useRecordMutation } from '@/hooks';
import { useCollaboration } from '@/contexts/CollaborationContext';
import { useState } from 'react';
import { Plus, Trash2, Users, Columns } from 'lucide-react';
import { FieldConfigModal } from '@/components/field/FieldConfigModal';
import { fieldsApi } from '@/lib/api/fields';
import { useQueryClient } from '@tanstack/react-query';
import { FieldType, type FieldConfig } from '@/types/field.types';

/**
 * 默认表格 ID（从 URL 或环境变量获取）
 * TODO: 从路由参数中获取 tableId
 */
const DEFAULT_TABLE_ID = '00000000-0000-0000-0000-000000000003'; // 客户订单管理表

/**
 * 表格视图页面（使用真实 API 数据）
 */
export function TablePage() {
  const queryClient = useQueryClient();

  // 协作用户上下文
  const { currentUser, switchUser } = useCollaboration();

  // 选中的记录 IDs
  const [selectedRecordIds, setSelectedRecordIds] = useState<Set<string>>(new Set());
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // 添加字段对话框
  const [showAddFieldDialog, setShowAddFieldDialog] = useState(false);
  const [newFieldConfig, setNewFieldConfig] = useState<Partial<FieldConfig>>({
    name: '',
    type: FieldType.text,
    props: {},
    required: false,
  });

  // 使用 TanStack Query Hook 获取数据
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useTableRecords(DEFAULT_TABLE_ID);

  // 记录增删改 Hook
  const { createRecord, deleteRecords, isCreating, isDeleting } =
    useRecordMutation(DEFAULT_TABLE_ID);

  // 添加行
  const handleAddRow = async () => {
    try {
      await createRecord({});
      setSelectedRecordIds(new Set());
    } catch (error) {
      console.error('Failed to add row:', error);
    }
  };

  // 添加字段
  const handleAddField = async () => {
    if (!newFieldConfig.name) {
      alert('请输入字段名称');
      return;
    }

    try {
      await fieldsApi.createField(DEFAULT_TABLE_ID, {
        name: newFieldConfig.name,
        type: newFieldConfig.type || FieldType.text,
        props: newFieldConfig.props,
        required: newFieldConfig.required,
      } as any);

      // 刷新数据
      queryClient.invalidateQueries({ queryKey: ['tableRecords', DEFAULT_TABLE_ID] });

      // 重置表单并关闭对话框
      setNewFieldConfig({
        name: '',
        type: FieldType.text,
        props: {},
        required: false,
      });
      setShowAddFieldDialog(false);
    } catch (error) {
      console.error('Failed to add field:', error);
      alert('添加字段失败，请重试');
    }
  };

  // 删除选中行
  const handleDeleteSelected = async () => {
    try {
      await deleteRecords(Array.from(selectedRecordIds));
      setSelectedRecordIds(new Set());
      setShowDeleteDialog(false);
    } catch (error) {
      console.error('Failed to delete rows:', error);
    }
  };

  // 切换行的选中状态
  const toggleRowSelection = (recordId: string) => {
    setSelectedRecordIds((prev) => {
      const next = new Set(prev);
      if (next.has(recordId)) {
        next.delete(recordId);
      } else {
        next.add(recordId);
      }
      return next;
    });
  };

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (!data?.records) return;

    if (selectedRecordIds.size === data.records.length) {
      setSelectedRecordIds(new Set());
    } else {
      setSelectedRecordIds(new Set(data.records.map((r) => r.id)));
    }
  };

  // 加载状态
  if (isLoading) {
    return (
      <div className="h-full flex flex-col bg-slate-50">
        <div className="border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
                客户订单管理表
              </h1>
              <p className="text-sm text-slate-500 mt-1">加载中...</p>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto">
            <TableSkeleton rowCount={10} colCount={5} />
          </div>
        </div>
      </div>
    );
  }

  // 错误状态
  if (isError) {
    return (
      <div className="h-full flex flex-col bg-slate-50">
        <div className="border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
                客户订单管理表
              </h1>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto">
            <TableError error={error as Error} onRetry={() => refetch()} />
          </div>
        </div>
      </div>
    );
  }

  // 正常状态
  const { fields, records, total } = data || { fields: [], records: [], total: 0 };

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* 页面标题和工具栏 */}
      <div className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
              客户订单管理表
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              共 {total} 条记录 · {fields.length} 个字段
            </p>
          </div>

          {/* 用户切换按钮 */}
          <button
            onClick={switchUser}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-sm"
            title="点击切换当前用户（模拟多人协作）"
          >
            <Users className="h-4 w-4" />
            <span className="font-medium">{currentUser.name}</span>
          </button>
        </div>

        {/* 工具栏 */}
        <div className="flex items-center gap-3">
          {/* 添加行按钮 */}
          <button
            onClick={handleAddRow}
            disabled={isCreating}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>{isCreating ? '添加中...' : '添加行'}</span>
          </button>

          {/* 添加字段按钮 */}
          <button
            onClick={() => setShowAddFieldDialog(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors shadow-sm"
          >
            <Columns className="h-4 w-4" />
            <span>添加字段</span>
          </button>

          {/* 删除选中按钮 */}
          <button
            onClick={() => setShowDeleteDialog(true)}
            disabled={selectedRecordIds.size === 0 || isDeleting}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            <Trash2 className="h-4 w-4" />
            <span>
              {isDeleting ? '删除中...' : `删除选中 (${selectedRecordIds.size})`}
            </span>
          </button>

          {/* 分隔线 */}
          <div className="h-6 w-px bg-slate-300 mx-2" />

          {/* 协作提示 */}
          <div className="text-sm text-slate-500">
            当前用户: <span style={{ color: currentUser.color, fontWeight: 600 }}>{currentUser.name}</span>
          </div>
        </div>
      </div>

      {/* 表格内容区域 */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto">
          {/* DataTable */}
          <div className="bg-white border border-slate-300 rounded-lg overflow-hidden shadow-sm">
            <DataTable
              tableId={DEFAULT_TABLE_ID}
              fields={fields}
              records={records}
              bordered={true}
              selectedRecordIds={selectedRecordIds}
              onToggleRowSelection={toggleRowSelection}
              onToggleSelectAll={toggleSelectAll}
              isAllSelected={data?.records ? selectedRecordIds.size === data.records.length : false}
            />
          </div>

          {/* 数据统计 */}
          <div className="mt-4 grid grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-sm text-slate-600">总记录数</div>
              <div className="text-2xl font-semibold text-slate-900 mt-1">
                {total}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-sm text-slate-600">字段数量</div>
              <div className="text-2xl font-semibold text-blue-600 mt-1">
                {fields.length}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-sm text-slate-600">API 状态</div>
              <div className="text-2xl font-semibold text-green-600 mt-1">
                在线
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 删除确认对话框 */}
      {showDeleteDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              确认删除
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              确定要删除选中的 {selectedRecordIds.size} 条记录吗？此操作无法撤销。
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteDialog(false)}
                className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleDeleteSelected}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeleting ? '删除中...' : '确认删除'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 添加字段对话框 */}
      {showAddFieldDialog && (
        <FieldConfigModal
          field={newFieldConfig as FieldConfig}
          isOpen={showAddFieldDialog}
          onClose={() => setShowAddFieldDialog(false)}
          onSave={handleAddField}
        />
      )}
    </div>
  );
}

import React, { useMemo, useState, useRef } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
} from '@tanstack/react-table';
import type { FieldConfig } from '@/types/field.types';
import { getCellRenderer } from '@/components/cells';
import { recordsApi } from '@/lib/api';
import { fieldsApi } from '@/lib/api/fields';
import { useQueryClient } from '@tanstack/react-query';
import { useCollaborationSync } from '@/hooks/useCollaboration';
import type { CellFocus } from '@/contexts/CollaborationContext';
import { FieldConfigModal } from '@/components/field/FieldConfigModal';

/**
 * DataTable 组件 Props
 */
export interface DataTableProps {
  /**
   * 表格 ID（用于更新记录）
   */
  tableId: string;

  /**
   * 字段配置列表
   */
  fields: FieldConfig[];

  /**
   * 记录数据
   * 每条记录是一个对象，key 是 field_id，value 是对应的值
   */
  records: Record<string, any>[];

  /**
   * 是否显示边框
   */
  bordered?: boolean;

  /**
   * 选中的记录 IDs
   */
  selectedRecordIds?: Set<string>;

  /**
   * 切换行选中状态
   */
  onToggleRowSelection?: (recordId: string) => void;

  /**
   * 切换全选状态
   */
  onToggleSelectAll?: () => void;

  /**
   * 是否全选
   */
  isAllSelected?: boolean;
}

/**
 * 其他用户正在编辑的单元格指示器
 */
const OtherUserEditingIndicator: React.FC<{
  focus: CellFocus;
}> = ({ focus }) => {
  return (
    <div
      className="absolute -top-1 -right-1 z-10 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium shadow-sm animate-pulse"
      style={{
        backgroundColor: focus.userColor,
        color: 'white',
      }}
    >
      <span>{focus.userName}</span>
      <span className="opacity-75">正在编辑...</span>
    </div>
  );
};

/**
 * DataTable 组件
 * 基于 TanStack Table 的多维表格渲染引擎
 * 支持单元格双击编辑、多选、聚焦同步、字段配置
 */
export const DataTable: React.FC<DataTableProps> = ({
  tableId,
  fields,
  records,
  bordered = true,
  selectedRecordIds = new Set(),
  onToggleRowSelection,
  onToggleSelectAll,
  isAllSelected = false,
}) => {
  const queryClient = useQueryClient();
  const { getCellFocus, broadcastFocusChange, broadcastDataUpdate } = useCollaborationSync(tableId);

  // 编辑状态：记录当前正在编辑的单元格
  const [editingCell, setEditingCell] = useState<{
    recordId: string;
    fieldId: string;
  } | null>(null);

  // 字段配置弹窗状态
  const [fieldConfigModal, setFieldConfigModal] = useState<{
    isOpen: boolean;
    field: FieldConfig | null;
  }>({
    isOpen: false,
    field: null,
  });

  // 处理单元格点击/聚焦（仅用于显示其他用户的焦点）
  const clickTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickCountRef = useRef(0);

  const handleCellClick = (recordId: string, fieldId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    clickCountRef.current += 1;

    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
    }

    clickTimeoutRef.current = setTimeout(() => {
      if (clickCountRef.current === 1) {
        console.log('Single click detected, broadcasting focus');
        broadcastFocusChange(recordId, fieldId);
      }
      clickCountRef.current = 0;
    }, 300);
  };

  const clearFocus = () => {
    broadcastFocusChange(null, null);
  };

  const handleCellDoubleClick = (recordId: string, fieldId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
      clickTimeoutRef.current = null;
    }
    clickCountRef.current = 0;

    console.log('=== Double Click Event ===');
    console.log('Record ID:', recordId);
    console.log('Field ID:', fieldId);

    setEditingCell({ recordId, fieldId });
    broadcastFocusChange(recordId, fieldId);
  };

  const handleSave = async (recordId: string, fieldId: string, value: any) => {
    try {
      setEditingCell(null);
      clearFocus();

      queryClient.setQueryData(['tableRecords', tableId], (old: any) => {
        if (!old) return old;

        return {
          ...old,
          records: old.records.map((record: any) => {
            if ((record._meta?.id || record.id) === recordId) {
              return {
                ...record,
                [fieldId]: value,
              };
            }
            return record;
          }),
        };
      });

      await recordsApi.updateRecord(tableId, recordId, {
        [fieldId]: value,
      });

      broadcastDataUpdate(recordId, { [fieldId]: value });
      queryClient.invalidateQueries({ queryKey: ['tableRecords', tableId] });
    } catch (error) {
      console.error('更新记录失败:', error);
      queryClient.invalidateQueries({ queryKey: ['tableRecords', tableId] });
    }
  };

  // 打开字段配置弹窗
  const handleFieldConfigClick = (field: FieldConfig, event: React.MouseEvent) => {
    event.stopPropagation();
    setFieldConfigModal({
      isOpen: true,
      field,
    });
  };

  // 保存字段配置
  const handleFieldConfigSave = async (updatedField: FieldConfig) => {
    try {
      await fieldsApi.updateField(tableId, updatedField.id, updatedField);
      queryClient.invalidateQueries({ queryKey: ['tableRecords', tableId] });
      setFieldConfigModal({ isOpen: false, field: null });
    } catch (error) {
      console.error('更新字段失败:', error);
      alert('更新字段失败，请重试');
    }
  };

  // 删除字段
  const handleFieldDelete = async () => {
    if (!fieldConfigModal.field) return;

    if (confirm(`确定要删除字段"${fieldConfigModal.field.name}"吗？此操作不可撤销。`)) {
      try {
        await fieldsApi.deleteField(tableId, fieldConfigModal.field.id);
        queryClient.invalidateQueries({ queryKey: ['tableRecords', tableId] });
        setFieldConfigModal({ isOpen: false, field: null });
      } catch (error) {
        console.error('删除字段失败:', error);
        alert('删除字段失败，请重试');
      }
    }
  };

  // 动态生成列定义
  const columns = useMemo<ColumnDef<Record<string, any>>[]>(() => {
    const columnDefs: ColumnDef<Record<string, any>>[] = [];

    // 1. 添加多选框列
    if (onToggleRowSelection) {
      columnDefs.push({
        id: 'select',
        header: () => (
          <div className="flex items-center justify-center">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={onToggleSelectAll}
              className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
            />
          </div>
        ),
        cell: (props) => {
          const recordId = props.row.original._meta?.id || props.row.original.id || '';
          const isSelected = selectedRecordIds.has(recordId);

          return (
            <div className="flex items-center justify-center">
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggleRowSelection(recordId)}
                className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          );
        },
        enableSorting: false,
        enableColumnFilter: false,
        size: 50,
      });
    }

    // 2. 添加字段列
    columnDefs.push(
      ...fields.map((field) => ({
        id: field.id,
        accessorKey: field.id,
        header: () => (
          <div className="flex items-center justify-between gap-2 group">
            <span>{field.name}</span>
            <button
              onClick={(e) => handleFieldConfigClick(field, e)}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-slate-200 rounded"
              title="配置字段"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </div>
        ),
        meta: {
          type: field.type,
          field: field,
        },
        cell: (props) => {
          const value = props.getValue();
          const row = props.row;
          const recordId = row.original._meta?.id || row.original.id || '';
          const CellRenderer = getCellRenderer(field.type);

          const isEditing =
            editingCell?.recordId === recordId && editingCell?.fieldId === field.id;

          const otherUserFocus = getCellFocus(recordId, field.id);
          const hasOtherUserFocus = otherUserFocus && otherUserFocus.userId !== '';

          return (
            <div className="relative">
              {hasOtherUserFocus && <OtherUserEditingIndicator focus={otherUserFocus} />}
              <div
                onClick={(e) => handleCellClick(recordId, field.id, e)}
                onDoubleClick={(e) => handleCellDoubleClick(recordId, field.id, e)}
                className={`
                  px-4 py-2 min-h-[48px]
                  transition-all duration-200
                  hover:bg-slate-50
                  cursor-pointer
                  relative
                  ${isEditing ? 'ring-2 ring-blue-500 bg-white' : ''}
                  ${hasOtherUserFocus ? 'ring-2' : ''}
                `}
                style={hasOtherUserFocus ? { borderColor: otherUserFocus!.userColor, borderWidth: '2px', borderStyle: 'solid' } : {}}
                title="双击编辑"
              >
                <CellRenderer
                  value={value}
                  field={field}
                  isEditing={isEditing}
                  onSave={(newValue) => handleSave(recordId, field.id, newValue)}
                />
              </div>
            </div>
          );
        },
      }))
    );

    return columnDefs;
  }, [
    fields,
    records,
    editingCell,
    selectedRecordIds,
    isAllSelected,
    onToggleRowSelection,
    onToggleSelectAll,
    getCellFocus,
    broadcastFocusChange,
  ]);

  const table = useReactTable({
    data: records,
    columns,
    getCoreRowModel: getCoreRowModel(),
    enableSorting: false,
    enableFilters: false,
  });

  return (
    <>
      <div className="w-full overflow-auto">
        <table
          className={`
            w-full border-collapse
            ${bordered ? 'border border-slate-200' : ''}
          `}
        >
          <thead className="bg-slate-50 border-b border-slate-200">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="
                      px-4 py-3
                      text-left text-xs font-semibold text-slate-600
                      uppercase tracking-wider
                      border-r border-b border-slate-200 last:border-r-0
                    "
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody className="bg-white divide-y divide-slate-200">
            {table.getRowModel().rows.map((row, rowIndex) => {
              const recordId = row.original._meta?.id || row.original.id || '';
              const isSelected = selectedRecordIds.has(recordId);

              return (
                <tr
                  key={row.id}
                  className={`
                    transition-colors duration-150
                    hover:bg-blue-50/30
                    ${isSelected ? 'bg-blue-50/70' : ''}
                    ${rowIndex % 2 === 0 && !isSelected ? 'bg-white' : !isSelected ? 'bg-slate-50/30' : ''}
                  `}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="relative border-r border-b border-slate-200 last:border-r-0"
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>

          {records.length === 0 && (
            <tbody>
              <tr>
                <td
                  colSpan={fields.length + (onToggleRowSelection ? 1 : 0)}
                  className="px-4 py-12 text-center text-slate-500"
                >
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-sm">暂无数据</p>
                    <p className="text-xs text-slate-400">点击上方"添加行"按钮创建第一条记录</p>
                  </div>
                </td>
              </tr>
            </tbody>
          )}
        </table>
      </div>

      {/* 字段配置弹窗 */}
      {fieldConfigModal.field && (
        <FieldConfigModal
          field={fieldConfigModal.field}
          isOpen={fieldConfigModal.isOpen}
          onClose={() => setFieldConfigModal({ isOpen: false, field: null })}
          onSave={handleFieldConfigSave}
          onDelete={handleFieldDelete}
        />
      )}
    </>
  );
};

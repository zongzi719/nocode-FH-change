import React from 'react';
import type { CellProps } from './cell.types';
import { TextInputCell } from './editors/TextInputCell';

/**
 * Email 单元格组件
 * 显示可点击的邮箱地址
 */
export const EmailCell: React.FC<CellProps> = ({
  value,
  field,
  recordId,
  isEditing,
  onSave,
}) => {
  // 编辑模式
  if (isEditing && onSave) {
    return (
      <TextInputCell
        value={value || ''}
        onSave={onSave}
        onCancel={() => {}}
      />
    );
  }

  // 显示模式
  if (!value) {
    return <span className="text-slate-300">—</span>;
  }

  return (
    <a
      href={`mailto:${value}`}
      className="text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      <svg
        className="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
      <span className="truncate">{value}</span>
    </a>
  );
};

import React from 'react';
import type { CellProps } from './cell.types';
import { TextInputCell } from './editors/TextInputCell';

/**
 * Phone 单元格组件
 * 显示可点击的电话号码
 */
export const PhoneCell: React.FC<CellProps> = ({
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
      href={`tel:${value}`}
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
          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
        />
      </svg>
      <span className="truncate">{value}</span>
    </a>
  );
};

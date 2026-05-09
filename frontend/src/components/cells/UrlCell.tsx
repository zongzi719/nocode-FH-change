import React from 'react';
import type { CellProps } from './cell.types';
import { TextInputCell } from './editors/TextInputCell';

/**
 * URL 单元格组件
 * 显示可点击的链接
 */
export const UrlCell: React.FC<CellProps> = ({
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

  // 确保URL有协议
  const url = value.startsWith('http://') || value.startsWith('https://')
    ? value
    : `https://${value}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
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
          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
        />
      </svg>
      <span className="truncate">{value}</span>
    </a>
  );
};

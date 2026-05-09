import React from 'react';
import type { CellProps } from './cell.types';

/**
 * Lookup 单元格组件
 * 显示从关联记录查找的值
 */
export const LookupCell: React.FC<CellProps> = ({
  value,
  field,
  recordId,
  isEditing,
  onSave,
}) => {
  if (value === null || value === undefined || value === '') {
    return <span className="text-slate-300">—</span>;
  }

  // Lookup可能返回单个值或数组
  const values = Array.isArray(value) ? value : [value];

  return (
    <span className="text-slate-700 flex items-center gap-1">
      <svg
        className="w-3.5 h-3.5 text-slate-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
      <span>
        {values.map((v, i) => (
          <span key={i}>
            {String(v)}
            {i < values.length - 1 && ', '}
          </span>
        ))}
      </span>
    </span>
  );
};

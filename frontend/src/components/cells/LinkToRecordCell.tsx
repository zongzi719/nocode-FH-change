import React from 'react';
import type { CellProps } from './cell.types';

interface LinkedRecord {
  id: string;
  title: string;
  avatar?: string;
}

interface LinkToRecordValue {
  ids: string[];
  previews?: LinkedRecord[];
}

/**
 * LinkToRecord 单元格组件
 * 显示关联记录列表
 */
export const LinkToRecordCell: React.FC<CellProps> = ({
  value,
  field,
  recordId,
  isEditing,
  onSave,
}) => {
  const linkValue = value as LinkToRecordValue;
  const previews = linkValue?.previews || [];

  if (previews.length === 0) {
    return <span className="text-slate-300">—</span>;
  }

  return (
    <div className="flex flex-wrap gap-1">
      {previews.map((record) => (
        <div
          key={record.id}
          className="inline-flex items-center gap-1.5 px-2 py-1 bg-blue-50 border border-blue-200 rounded text-sm hover:bg-blue-100 cursor-pointer"
        >
          {record.avatar && (
            <img
              src={record.avatar}
              alt={record.title}
              className="w-4 h-4 rounded-full"
            />
          )}
          <svg
            className="w-3.5 h-3.5 text-blue-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
            />
          </svg>
          <span className="text-blue-700 font-medium">{record.title}</span>
        </div>
      ))}
      {linkValue?.ids && linkValue.ids.length > previews.length && (
        <span className="text-sm text-slate-500">
          +{linkValue.ids.length - previews.length} 更多
        </span>
      )}
    </div>
  );
};

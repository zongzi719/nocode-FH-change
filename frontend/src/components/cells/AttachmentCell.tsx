import React from 'react';
import type { CellProps } from './cell.types';

interface Attachment {
  id: string;
  name: string;
  url: string;
  size?: number;
  type?: string;
}

/**
 * Attachment 单元格组件
 * 显示附件列表
 */
export const AttachmentCell: React.FC<CellProps> = ({
  value,
  field,
  recordId,
  isEditing,
  onSave,
}) => {
  const attachments = Array.isArray(value) ? value as Attachment[] : [];

  if (attachments.length === 0) {
    return <span className="text-slate-300">—</span>;
  }

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  return (
    <div className="flex flex-wrap gap-2">
      {attachments.map((attachment) => (
        <a
          key={attachment.id}
          href={attachment.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded border border-slate-300 text-sm"
          onClick={(e) => e.stopPropagation()}
        >
          <svg
            className="w-4 h-4 text-slate-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
            />
          </svg>
          <span className="truncate max-w-[150px]">{attachment.name}</span>
          {attachment.size && (
            <span className="text-xs text-slate-500">
              {formatFileSize(attachment.size)}
            </span>
          )}
        </a>
      ))}
    </div>
  );
};

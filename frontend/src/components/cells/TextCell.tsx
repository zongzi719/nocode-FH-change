import React from 'react';
import type { CellProps } from './cell.types';
import { TextInputCell } from './editors';

/**
 * 文本单元格组件
 * 默认的左对齐简洁文字
 * 支持双击编辑
 */
export const TextCell: React.FC<CellProps> = ({ value, field, isEditing, onSave }) => {
  // 编辑模式
  if (isEditing && onSave) {
    return (
      <TextInputCell
        value={value}
        onSave={(newValue) => onSave(field.id, newValue)}
        onCancel={() => onSave(field.id, value)}
      />
    );
  }

  // 显示模式：空状态处理
  if (value === null || value === undefined || value === '') {
    return <span className="text-slate-300">—</span>;
  }

  return (
    <div className="truncate text-left text-slate-700">
      {String(value)}
    </div>
  );
};

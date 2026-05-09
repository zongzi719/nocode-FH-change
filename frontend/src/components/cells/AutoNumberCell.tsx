import React from 'react';
import type { CellProps } from './cell.types';

/**
 * AutoNumber 单元格组件
 * 显示自动编号
 */
export const AutoNumberCell: React.FC<CellProps> = ({
  value,
  field,
  recordId,
  isEditing,
  onSave,
}) => {
  if (!value && value !== 0) {
    return <span className="text-slate-300">—</span>;
  }

  const prefix = field.props?.prefix || '';
  const suffix = field.props?.suffix || '';
  const digits = field.props?.digits || 4;

  // 格式化数字，补零
  const formattedNumber = String(value).padStart(digits, '0');

  return (
    <span className="font-mono text-slate-700">
      {prefix}{formattedNumber}{suffix}
    </span>
  );
};

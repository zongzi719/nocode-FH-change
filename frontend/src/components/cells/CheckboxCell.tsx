import React from 'react';
import type { CellProps } from './cell.types';

/**
 * Checkbox 单元格组件
 * 显示复选框状态
 */
export const CheckboxCell: React.FC<CellProps> = ({
  value,
  field,
  recordId,
  isEditing,
  onSave,
}) => {
  const checked = Boolean(value);

  const handleToggle = () => {
    if (onSave) {
      onSave(!checked);
    }
  };

  return (
    <div className="flex items-center justify-center h-full">
      <input
        type="checkbox"
        checked={checked}
        onChange={handleToggle}
        disabled={!onSave}
        className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
      />
    </div>
  );
};

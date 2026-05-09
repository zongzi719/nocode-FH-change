import React from 'react';
import type { CellProps } from './cell.types';

/**
 * Formula 单元格组件
 * 显示公式计算结果
 */
export const FormulaCell: React.FC<CellProps> = ({
  value,
  field,
  recordId,
  isEditing,
  onSave,
}) => {
  if (value === null || value === undefined || value === '') {
    return <span className="text-slate-300">—</span>;
  }

  // 根据返回类型格式化显示
  const returnType = field.props?.returnType || 'text';

  let displayValue: React.ReactNode = value;

  if (returnType === 'number' && typeof value === 'number') {
    displayValue = value.toLocaleString('zh-CN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  } else if (returnType === 'currency' && typeof value === 'number') {
    displayValue = `¥${value.toLocaleString('zh-CN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  } else if (returnType === 'percent' && typeof value === 'number') {
    displayValue = `${(value * 100).toFixed(2)}%`;
  } else if (returnType === 'boolean') {
    displayValue = value ? '✓' : '✗';
  }

  return (
    <span className="text-slate-700 italic flex items-center gap-1">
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
          d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
        />
      </svg>
      {displayValue}
    </span>
  );
};

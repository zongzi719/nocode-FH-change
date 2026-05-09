import React from 'react';
import type { CellProps } from './cell.types';
import { FieldType, type FieldProps } from '@/types/field.types';
import { NumberInputCell } from './editors';

/**
 * 数值单元格组件
 * - 逻辑：数值右对齐
 * - 样式：使用 font-mono 字体
 * - 如果是金额，需实现千分位分割（如 1,234.56）
 * 支持双击编辑
 */
export const NumberCell: React.FC<CellProps> = ({ value, field, isEditing, onSave }) => {
  // 编辑模式
  if (isEditing && onSave) {
    return (
      <NumberInputCell
        value={value}
        onSave={(newValue) => onSave(field.id, newValue)}
        onCancel={() => onSave(field.id, value)}
      />
    );
  }

  // 空状态处理
  if (value === null || value === undefined || value === '') {
    return <span className="text-slate-300">—</span>;
  }

  // 格式化数值：千分位分割
  const formatNumber = (val: number, type: FieldType): string => {
    const precision = field.props?.precision || (type === FieldType.currency ? 2 : 0);
    const symbol = field.props?.symbol || '';

    // 格式化为千分位
    const formatted = val.toLocaleString('en-US', {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    });

    // 如果是货币类型，添加符号
    if (type === FieldType.currency && symbol) {
      return `${symbol}${formatted}`;
    }

    return formatted;
  };

  // 处理百分号类型
  const displayValue =
    field.type === FieldType.percent
      ? `${Number(value).toFixed(1)}%`
      : formatNumber(Number(value), field.type);

  return (
    <div className="truncate text-right font-mono text-slate-700">
      {displayValue}
    </div>
  );
};

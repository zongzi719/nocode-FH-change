import React from 'react';
import type { CellProps } from './cell.types';
import type { SelectOption } from '@/types/field.types';
import { SelectInputCell } from './editors';

/**
 * 颜色映射配置
 * 浅色背景 + 深色文字，避免刺眼的纯色
 */
const COLOR_MAP: Record<string, { bg: string; text: string }> = {
  blue: { bg: 'bg-blue-100', text: 'text-blue-700' },
  green: { bg: 'bg-green-100', text: 'text-green-700' },
  red: { bg: 'bg-red-100', text: 'text-red-700' },
  yellow: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  orange: { bg: 'bg-orange-100', text: 'text-orange-700' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-700' },
  pink: { bg: 'bg-pink-100', text: 'text-pink-700' },
  gray: { bg: 'bg-gray-100', text: 'text-gray-700' },
  cyan: { bg: 'bg-cyan-100', text: 'text-cyan-700' },
  indigo: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
  teal: { bg: 'bg-teal-100', text: 'text-teal-700' },
  lime: { bg: 'bg-lime-100', text: 'text-lime-700' },
};

/**
 * 获取颜色样式类
 */
const getColorClasses = (color?: string): { bg: string; text: string } => {
  if (!color) return COLOR_MAP.gray;
  return COLOR_MAP[color] || COLOR_MAP.gray;
};

/**
 * 单选单元格组件
 * - 逻辑：从 field.props 中读取该选项的颜色配置
 * - 样式：渲染为类似 shadcn/ui Badge 的胶囊状标签，背景带透明度
 * 支持双击编辑
 */
export const SelectCell: React.FC<CellProps> = ({ value, field, isEditing, onSave }) => {
  // 编辑模式
  if (isEditing && onSave) {
    return (
      <SelectInputCell
        value={value}
        field={field}
        onSave={(newValue) => onSave(field.id, newValue)}
        onCancel={() => onSave(field.id, value)}
      />
    );
  }

  // 空状态处理
  if (value === null || value === undefined || value === '') {
    return <span className="text-slate-300">—</span>;
  }

  // 从 field.props 中查找选项配置
  const options: SelectOption[] = field.props?.options || [];
  const selectedOption = options.find((opt) => opt.id === value);

  if (!selectedOption) {
    return <span className="text-slate-400">{String(value)}</span>;
  }

  const colorClasses = getColorClasses(selectedOption.color);

  return (
    <div className="flex items-center">
      <span
        className={`
          inline-flex items-center px-2.5 py-0.5
          rounded-full text-xs font-medium
          ${colorClasses.bg} ${colorClasses.text}
          whitespace-nowrap
        `}
      >
        {selectedOption.name}
      </span>
    </div>
  );
};

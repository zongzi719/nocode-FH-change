import React from 'react';
import { Calendar } from 'lucide-react';
import { format } from 'date-fns';
import type { CellProps } from './cell.types';

/**
 * 日期单元格组件
 * - 逻辑：使用 date-fns 格式化时间
 * - 样式：左侧带一个灰色的 Calendar 图标，文字颜色为 text-muted-foreground
 */
export const DateCell: React.FC<CellProps> = ({ value, field }) => {
  // 空状态处理
  if (value === null || value === undefined || value === '') {
    return <span className="text-slate-300">—</span>;
  }

  let date: Date;

  // 尝试解析日期
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'string') {
    date = new Date(value);
    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      return <span className="text-slate-400">Invalid Date</span>;
    }
  } else {
    return <span className="text-slate-400">—</span>;
  }

  // 从 field.props 获取日期格式配置，默认为 'MMM dd, yyyy'
  const dateFormat = field.props?.dateFormat || 'MMM dd, yyyy';
  const includeTime = field.props?.includeTime || false;

  // 格式化日期
  const formatString = includeTime ? `${dateFormat} HH:mm` : dateFormat;
  const formattedDate = format(date, formatString);

  return (
    <div className="flex items-center gap-2 text-slate-600">
      <Calendar className="h-4 w-4 text-slate-400 flex-shrink-0" />
      <span className="whitespace-nowrap">{formattedDate}</span>
    </div>
  );
};

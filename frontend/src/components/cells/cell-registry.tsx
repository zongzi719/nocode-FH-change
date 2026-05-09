import React from 'react';
import { FieldType } from '@/types/field.types';
import type { CellRegistry, CellRenderer } from './cell.types';
import { TextCell } from './TextCell';
import { NumberCell } from './NumberCell';
import { SelectCell } from './SelectCell';
import { DateCell } from './DateCell';
import { CheckboxCell } from './CheckboxCell';
import { MultiSelectCell } from './MultiSelectCell';
import { RatingCell } from './RatingCell';
import { UrlCell } from './UrlCell';
import { EmailCell } from './EmailCell';
import { PhoneCell } from './PhoneCell';
import { AttachmentCell } from './AttachmentCell';
import { LinkToRecordCell } from './LinkToRecordCell';
import { MemberCell } from './MemberCell';
import { AutoNumberCell } from './AutoNumberCell';
import { FormulaCell } from './FormulaCell';
import { LookupCell } from './LookupCell';

/**
 * 默认单元格组件（用于未实现的字段类型）
 */
const DefaultCell: CellRenderer = ({ value }) => {
  if (value === null || value === undefined || value === '') {
    return <span className="text-slate-300">—</span>;
  }
  return <span className="text-slate-700">{String(value)}</span>;
};

/**
 * 单元格组件注册表
 * 将 FieldType 映射到对应的 React 组件
 */
export const CELL_REGISTRY: CellRegistry = {
  // 基础类型
  [FieldType.text]: TextCell,
  [FieldType.long_text]: TextCell,

  // 数值类型
  [FieldType.number]: NumberCell,
  [FieldType.currency]: NumberCell,
  [FieldType.percent]: NumberCell,
  [FieldType.rating]: RatingCell,

  // 复选框
  [FieldType.checkbox]: CheckboxCell,

  // 选择类型
  [FieldType.select]: SelectCell,
  [FieldType.multi_select]: MultiSelectCell,

  // 日期类型
  [FieldType.date]: DateCell,
  [FieldType.created_time]: DateCell,
  [FieldType.modified_time]: DateCell,

  // 联系方式
  [FieldType.url]: UrlCell,
  [FieldType.email]: EmailCell,
  [FieldType.phone]: PhoneCell,

  // 用户类型
  [FieldType.created_by]: MemberCell,
  [FieldType.modified_by]: MemberCell,
  [FieldType.member]: MemberCell,

  // 关联类型
  [FieldType.link_to_record]: LinkToRecordCell,
  [FieldType.lookup]: LookupCell,

  // 计算类型
  [FieldType.formula]: FormulaCell,
  [FieldType.auto_number]: AutoNumberCell,

  // 附件类型
  [FieldType.attachment]: AttachmentCell,

  // 条形码（暂使用默认组件）
  [FieldType.barcode]: DefaultCell,
};

/**
 * 根据字段类型获取对应的单元格组件
 */
export const getCellRenderer = (fieldType: FieldType): CellRenderer => {
  return CELL_REGISTRY[fieldType] || DefaultCell;
};

/**
 * CellRegistry 提供者组件（可选，用于上下文注入）
 */
export const CellRegistryProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return <>{children}</>;
};

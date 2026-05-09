import { FieldType, type FieldConfig } from '@/types/field.types';

/**
 * 单元格组件 Props
 */
export interface CellProps {
  value: any;
  field: FieldConfig;
  isEditing?: boolean;
  onEdit?: () => void;
  onSave?: (fieldId: string, value: any) => void;
}

/**
 * 单元格渲染器组件类型
 */
export type CellRenderer = React.ComponentType<CellProps>;

/**
 * 单元格注册表类型
 */
export type CellRegistry = Record<FieldType, CellRenderer>;

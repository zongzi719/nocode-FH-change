/**
 * 字段类型枚举
 */
export enum FieldType {
  text = 'text',
  long_text = 'long_text',
  number = 'number',
  currency = 'currency',
  percent = 'percent',
  rating = 'rating',
  checkbox = 'checkbox',
  select = 'select',
  multi_select = 'multi_select',
  date = 'date',
  created_time = 'created_time',
  modified_time = 'modified_time',
  created_by = 'created_by',
  modified_by = 'modified_by',
  member = 'member',
  link_to_record = 'link_to_record',
  lookup = 'lookup',
  formula = 'formula',
  attachment = 'attachment',
  url = 'url',
  email = 'email',
  phone = 'phone',
  auto_number = 'auto_number',
  barcode = 'barcode',
}

/**
 * 字段配置接口
 */
export interface FieldConfig {
  id: string;
  name: string;
  type: FieldType;
  props?: Record<string, any>;
  required?: boolean;
}

/**
 * 单选选项配置
 */
export interface SelectOption {
  id: string;
  name: string;
  color?: string;
}

/**
 * 字段属性配置
 */
export interface FieldProps {
  // select/multi_select
  options?: SelectOption[];

  // number/currency
  precision?: number;
  symbol?: string; // 货币符号

  // date
  dateFormat?: string;
  includeTime?: boolean;

  // 其他类型配置...
}

/**
 * 字段类型枚举
 */
export enum FieldType {
  TEXT = 'text',
  LONG_TEXT = 'long_text',
  NUMBER = 'number',
  CURRENCY = 'currency',
  PERCENT = 'percent',
  RATING = 'rating',
  SELECT = 'select',
  MULTI_SELECT = 'multi_select',
  DATE = 'date',
  CREATED_TIME = 'created_time',
  MODIFIED_TIME = 'modified_time',
  CREATED_BY = 'created_by',
  MODIFIED_BY = 'modified_by',
  LOOKUP = 'lookup',
  FORMULA = 'formula',
  LINK_TO_RECORD = 'link_to_record',
  ATTACHMENT = 'attachment',
  CHECKBOX = 'checkbox',
  URL = 'url',
  EMAIL = 'email',
  PHONE = 'phone',
  MEMBER = 'member',
  AUTO_NUMBER = 'auto_number',
  BARCODE = 'barcode',
}

/**
 * 过滤操作符枚举
 */
export enum FilterOperator {
  EQUALS = 'equals',
  NOT_EQUALS = 'notEquals',
  CONTAINS = 'contains',
  NOT_CONTAINS = 'notContains',
  STARTS_WITH = 'startsWith',
  ENDS_WITH = 'endsWith',
  GREATER_THAN = 'greaterThan',
  GREATER_THAN_OR_EQUAL = 'greaterThanOrEqual',
  LESS_THAN = 'lessThan',
  LESS_THAN_OR_EQUAL = 'lessThanOrEqual',
  IS_EMPTY = 'isEmpty',
  IS_NOT_EMPTY = 'isNotEmpty',
  IN = 'in',
  NOT_IN = 'notIn',
}

/**
 * 过滤条件接口
 */
export interface FilterCondition {
  fieldId: string;
  operator: FilterOperator;
  value?: any;
}

/**
 * 过滤器配置接口（存储在 View.props 中）
 */
export interface FilterConfig {
  conjunction?: 'and' | 'or';
  conditions: FilterCondition[];
  groups?: FilterConfig[]; // 支持嵌套条件组
}

/**
 * 排序配置接口（存储在 View.props 中）
 */
export interface SortConfig {
  fieldId: string;
  desc: boolean;
}

/**
 * 字段定义接口（从 Fields 表查询）
 */
export interface FieldDefinition {
  id: string;
  tableId: string;
  name: string;
  type: FieldType;
  props: Record<string, any>;
  isRequired: boolean;
  isUnique: boolean;
  isSystem: boolean;
}

/**
 * 视图配置接口（从 Views 表查询）
 */
export interface ViewConfig {
  id: string;
  tableId: string;
  name: string;
  type: string;
  props: {
    filter?: FilterConfig;
    sort?: SortConfig[];
    columns?: string[];
    [key: string]: any;
  };
}

/**
 * 数据验证错误
 */
export class ValidationError extends Error {
  constructor(
    public fieldId: string,
    public fieldType: FieldType,
    public value: any,
    message: string
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * 字段不存在错误
 */
export class FieldNotFoundError extends Error {
  constructor(public fieldId: string) {
    super(`Field not found: ${fieldId}`);
    this.name = 'FieldNotFoundError';
  }
}
